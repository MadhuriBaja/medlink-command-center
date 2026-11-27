import os
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Literal

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from cyberwave import Cyberwave


ENVIRONMENT_ID = "7db53952-93ef-48dc-84c1-a266d4c25a5a"
TWIN_ID = "870a386b-7cf9-4d52-9e78-18240f7d1b9e"

cyberwave_client = None
robot = None


def load_api_key():
    # Render and other hosting platforms provide environment variables.
    api_key = os.getenv("CYBERWAVE_API_KEY")

    if api_key:
        return api_key

    # Local development fallback.
    env_file = Path(__file__).resolve().parent.parent / ".env.local"

    if env_file.exists():
        for line in env_file.read_text(encoding="utf-8").splitlines():
            line = line.strip()

            if line.startswith("CYBERWAVE_API_KEY="):
                key = line.split("=", 1)[1].strip().strip('"').strip("'")
                if key:
                    return key

    raise RuntimeError("CYBERWAVE_API_KEY is missing.")


@asynccontextmanager
async def lifespan(app: FastAPI):
    global cyberwave_client, robot

    api_key = load_api_key()
    cyberwave_client = Cyberwave(api_key=api_key)

    # Use Playground only. Do not start MuJoCo.
    cyberwave_client.affect("playground")

    robot = cyberwave_client.twin(
        twin_id=TWIN_ID,
        environment_id=ENVIRONMENT_ID,
    )

    print("MedLink Cyberwave backend connected.")
    print("Runtime: Playground")
    print("Digital twin:", TWIN_ID)

    yield

    if cyberwave_client:
        cyberwave_client.disconnect()


app = FastAPI(
    title="MedLink Cyberwave Backend",
    description="Backend service connecting MedLink to its Cyberwave digital twin.",
    version="1.1.0",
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


@app.get("/")
def root():
    return {
        "service": "MedLink Cyberwave Backend",
        "status": "running",
    }


@app.get("/api/health")
def health():
    return {
        "status": "connected" if robot is not None else "disconnected",
        "runtime": "playground",
        "environment_id": ENVIRONMENT_ID,
        "twin_id": TWIN_ID,
    }


@app.get("/api/robot/state")
def get_robot_state():
    if robot is None:
        raise HTTPException(
            status_code=503,
            detail="Cyberwave robot is not connected.",
        )

    try:
        return {
            "robot": "MedLink Rover",
            "twin_id": TWIN_ID,
            "runtime": "playground",
            "pose": robot.get_pose(),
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
                0.1,
                duration=0.2,
                rate_hz=5,
            )

            message = "Short forward movement command published."

        else:
            robot.locomotion.stop()
            message = "Stop command published."

        return {
            "success": True,
            "command": request.command,
            "message": message,
            "runtime": "playground",
            "execution_verified": False,
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Cyberwave command failed: {error}",
        )
