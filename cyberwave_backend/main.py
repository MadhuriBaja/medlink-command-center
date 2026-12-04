
import os
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Literal

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from pymongo import MongoClient
from pymongo.errors import DuplicateKeyError
from cyberwave import Cyberwave


ENVIRONMENT_ID = "7db53952-93ef-48dc-84c1-a266d4c25a5a"
TWIN_ID = "870a386b-7cf9-4d52-9e78-18240f7d1b9e"

cyberwave_client = None
robot = None
mongo_client = None
database = None
mongo_status = "disconnected"


def load_env_value(name: str):
    value = os.getenv(name)

    if value:
        return value

    env_file = Path(__file__).resolve().parent.parent / ".env.local"

    if env_file.exists():
        for line in env_file.read_text(encoding="utf-8").splitlines():
            line = line.strip()

            if line.startswith(f"{name}="):
                value = line.split("=", 1)[1].strip().strip('"').strip("'")
                if value:
                    return value

    return None


def load_api_key():
    api_key = load_env_value("CYBERWAVE_API_KEY")

    if not api_key:
        raise RuntimeError("CYBERWAVE_API_KEY is missing.")

    return api_key


def load_mongodb_uri():
    uri = load_env_value("MONGODB_URI")

    if not uri:
        raise RuntimeError("MONGODB_URI is missing.")

    return uri


def get_requests_collection():
    if database is None:
        raise HTTPException(
            status_code=503,
            detail="MongoDB is not connected.",
        )

    return database["medicine_requests"]


def serialize_request(document):
    return {
        "id": document["id"],
        "patient": document["patient"],
        "ward": document["ward"],
        "medicine": document["medicine"],
        "priority": document["priority"],
        "status": document["status"],
        "created_at": document["created_at"].isoformat(),
        "updated_at": document["updated_at"].isoformat(),
    }


def seed_initial_requests():
    collection = get_requests_collection()

    if collection.count_documents({}) > 0:
        return

    now = datetime.now(timezone.utc)

    initial_requests = [
        {
            "id": "MED-2041",
            "patient": "Patient 01",
            "ward": "Ward A",
            "medicine": "Antibiotic Kit",
            "priority": "Routine",
            "status": "Queued",
        },
        {
            "id": "MED-2042",
            "patient": "Patient 02",
            "ward": "Ward C",
            "medicine": "Pain Relief Kit",
            "priority": "High",
            "status": "Queued",
        },
        {
            "id": "MED-2043",
            "patient": "Patient 03",
            "ward": "Ward B",
            "medicine": "Emergency Cardiac Kit",
            "priority": "Critical",
            "status": "Queued",
        },
    ]

    documents = [
        {
            **request,
            "created_at": now,
            "updated_at": now,
        }
        for request in initial_requests
    ]

    collection.insert_many(documents)
    print("Initial medicine requests inserted into MongoDB.")


@asynccontextmanager
async def lifespan(app: FastAPI):
    global cyberwave_client, robot
    global mongo_client, database, mongo_status

    # Connect to MongoDB independently of Cyberwave.
    try:
        mongodb_uri = load_mongodb_uri()

        mongo_client = MongoClient(
            mongodb_uri,
            serverSelectionTimeoutMS=5000,
        )

        mongo_client.admin.command("ping")
        database = mongo_client["medlink"]
        mongo_status = "connected"

        database["medicine_requests"].create_index("id", unique=True)

        seed_initial_requests()

        print("MedLink MongoDB connected.")
        print("Database: medlink")

    except Exception as error:
        mongo_status = "disconnected"
        database = None

        if mongo_client:
            mongo_client.close()
            mongo_client = None

        print("MongoDB connection failed:", error)

    # Connect to Cyberwave.
    api_key = load_api_key()
    cyberwave_client = Cyberwave(api_key=api_key)

    cyberwave_client.affect("playground")

    robot = cyberwave_client.twin(
        twin_id=TWIN_ID,
        environment_id=ENVIRONMENT_ID,
    )

    print("MedLink Cyberwave backend connected.")
    print("Runtime: Playground")
    print("Digital twin:", TWIN_ID)

    # Temporary Cyberwave twin diagnostics.
    print("Twin class:", type(robot).__name__)
    print("Has navigation:", hasattr(robot, "navigation"))
    print("Has locomotion:", hasattr(robot, "locomotion"))
    print("Twin object attributes:", sorted(vars(robot).keys()))

    twin_data = getattr(robot, "_data", None)

    if twin_data is not None:
        capabilities = getattr(twin_data, "capabilities", None)
    else:
        capabilities = getattr(robot, "capabilities", None)

    print("Twin capabilities:", capabilities)

    yield

    if cyberwave_client:
        cyberwave_client.disconnect()

    if mongo_client:
        mongo_client.close()
        print("MedLink MongoDB disconnected.")


app = FastAPI(
    title="MedLink Smart Hospital Backend",
    description="Backend connecting MedLink to MongoDB and its Cyberwave digital twin.",
    version="1.4.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:3001",
        "https://medlink-command-center.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class PoseRequest(BaseModel):
    pose: list[float] = Field(min_length=6, max_length=6)


class RobotCommandRequest(BaseModel):
    command: Literal["move_forward", "stop"]


class MedicineRequestCreate(BaseModel):
    id: str = Field(min_length=1, max_length=50)
    patient: str = Field(min_length=1, max_length=100)
    ward: Literal["Ward A", "Ward B", "Ward C"]
    medicine: str = Field(min_length=1, max_length=150)
    priority: Literal["Critical", "High", "Routine"]
    status: Literal["Queued", "Delivering", "Delivered"] = "Queued"


@app.get("/")
def root():
    return {
        "service": "MedLink Smart Hospital Backend",
        "status": "running",
        "database": mongo_status,
    }


@app.get("/api/health")
def health():
    return {
        "status": "connected" if robot is not None else "disconnected",
        "runtime": "playground",
        "environment_id": ENVIRONMENT_ID,
        "twin_id": TWIN_ID,
        "database": mongo_status,
    }


@app.get("/api/database/health")
def database_health():
    if database is None:
        raise HTTPException(
            status_code=503,
            detail="MongoDB is not connected.",
        )

    try:
        mongo_client.admin.command("ping")

        return {
            "status": "connected",
            "database": database.name,
            "message": "MongoDB Atlas connection is healthy.",
        }

    except Exception as error:
        raise HTTPException(
            status_code=503,
            detail=f"MongoDB health check failed: {error}",
        )


# ---------------- MEDICINE REQUEST APIs ----------------

@app.get("/api/requests")
def get_medicine_requests():
    collection = get_requests_collection()

    documents = collection.find().sort("created_at", 1)

    return [
        serialize_request(document)
        for document in documents
    ]


@app.get("/api/requests/{request_id}")
def get_medicine_request(request_id: str):
    collection = get_requests_collection()

    document = collection.find_one({"id": request_id})

    if document is None:
        raise HTTPException(
            status_code=404,
            detail="Medicine request not found.",
        )

    return serialize_request(document)


@app.post("/api/requests", status_code=201)
def create_medicine_request(request: MedicineRequestCreate):
    collection = get_requests_collection()

    now = datetime.now(timezone.utc)

    document = {
        **request.model_dump(),
        "created_at": now,
        "updated_at": now,
    }

    try:
        collection.insert_one(document)

    except DuplicateKeyError:
        raise HTTPException(
            status_code=409,
            detail="A medicine request with this ID already exists.",
        )

    return {
        "success": True,
        "message": "Medicine request saved to MongoDB.",
        "request": serialize_request(document),
    }


@app.put("/api/requests/{request_id}")
def update_medicine_request(
    request_id: str,
    request: MedicineRequestCreate,
):
    if request.id != request_id:
        raise HTTPException(
            status_code=400,
            detail="Request ID in the URL and body must match.",
        )

    collection = get_requests_collection()

    existing = collection.find_one({"id": request_id})

    if existing is None:
        raise HTTPException(
            status_code=404,
            detail="Medicine request not found.",
        )

    updated_fields = request.model_dump()
    updated_fields["updated_at"] = datetime.now(timezone.utc)

    collection.update_one(
        {"id": request_id},
        {"$set": updated_fields},
    )

    updated_document = collection.find_one({"id": request_id})

    return {
        "success": True,
        "message": "Medicine request updated in MongoDB.",
        "request": serialize_request(updated_document),
    }


@app.delete("/api/requests/{request_id}")
def delete_medicine_request(request_id: str):
    collection = get_requests_collection()

    result = collection.delete_one({"id": request_id})

    if result.deleted_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Medicine request not found.",
        )

    return {
        "success": True,
        "message": f"Medicine request {request_id} deleted.",
    }


# ---------------- CYBERWAVE ROBOT APIs ----------------


@app.get("/api/robot/state")
def get_robot_state():
    if robot is None:
        raise HTTPException(
            status_code=503,
            detail="Cyberwave robot is not connected.",
        )

    try:
        mqtt_wrapper = cyberwave_client.mqtt
        mqtt_client = mqtt_wrapper._client

        return {
            "robot": "MedLink Rover",
            "twin_id": TWIN_ID,
            "runtime": "playground",
            "pose": robot.get_pose(),
            "mqtt": {
                "connected": mqtt_wrapper.connected,
                "broker": mqtt_client.mqtt_broker,
                "port": mqtt_client.mqtt_port,
                "protocol_v5": mqtt_client.is_mqtt_v5,
                "network_loop_running": mqtt_client._network_loop_running,
                "disconnect_count": mqtt_wrapper.disconnect_count,
                "last_error": str(
                    getattr(mqtt_client, "last_error", None)
                ),
            },
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Could not read robot state: {error}",
        )

    
@app.post("/api/robot/pose")
def update_robot_pose(request: PoseRequest):
    if robot is None:
        raise HTTPException(
            status_code=503,
            detail="Cyberwave robot is not connected.",
        )

    try:
        robot.pose.set(request.pose)

        return {
            "success": True,
            "message": "Pose update published through Cyberwave.",
            "pose": robot.get_pose(),
            "execution_verified": False,
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Could not publish robot pose: {error}",
        )




@app.post("/api/robot/command")
def send_robot_command(request: RobotCommandRequest):
    if robot is None:
        raise HTTPException(
            status_code=503,
            detail="Cyberwave robot is not connected.",
        )

    try:
        if request.command == "move_forward":
            robot.locomotion.move_forward(
                distance=0.2,
                duration=1.0,
                rate_hz=10.0,
                source_type="sim_tele",
            )
            message = "Cyberwave simulation forward command published."

        else:
            robot.locomotion.stop(
                source_type="sim_tele",
            )
            message = "Cyberwave simulation stop command published."

        return {
            "success": True,
            "command": request.command,
            "message": message,
            "runtime": "playground",
            "execution_verified": False,
        }

    except Exception as error:
        import traceback
        traceback.print_exc()

        raise HTTPException(
            status_code=500,
            detail=f"Cyberwave command failed: {error}",
        )
