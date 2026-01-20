from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
import uuid
import time
import uvicorn

app = FastAPI(title="Trip Travel Planner API")

# -------------------- CORS --------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -------------------- Models --------------------
class ChatRequest(BaseModel):
    query: str
    session_id: str

# -------------------- Session --------------------
@app.get("/new-session")
def new_session():
    return {"session_id": str(uuid.uuid4())}

# -------------------- Streaming Chat --------------------
@app.post("/route_query")
def route_query(payload: ChatRequest):
    def event_stream():
        reply = (
            f"✈️ Planning your trip for: {payload.query}\n\n"
            "Here are some suggestions:\n"
            "- Best time to visit\n"
            "- Top attractions\n"
            "- Budget tips\n"
        )

        for word in reply.split():
            yield f"data: {word} \n\n"
            time.sleep(0.08)

        yield "data: [DONE]\n\n"

    return StreamingResponse(event_stream(), media_type="text/event-stream")
# -------------------- Run Server --------------------
if __name__ == "__main__":
    uvicorn.run("stateful_trip_agent:app", host="0.0.0.0", port=8000)