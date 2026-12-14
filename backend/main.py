import os
from contextlib import asynccontextmanager

import torch
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
# from pythainlp.tokenize import word_tokenize
from fastapi import Depends
from sqlalchemy import text
from sqlalchemy.orm import Session
from database import get_db

import auth_routes

from model import (
    AttentionDecoder, BidirectionalEncoder, Seq2SeqG2P,
    SOS_IDX, EOS_IDX, invert_vocab, tokens_to_rtgs,
)

state = {}


def load_checkpoint():
    repo_id = os.getenv("bigcutecat/thaig2p")  # e.g. "your-username/thai-g2p"
    if repo_id:
        from huggingface_hub import hf_hub_download
        path = hf_hub_download(repo_id=repo_id, filename="g2p_model.pt")
    else:
        path = "g2p_model.pt"
    return torch.load(path, map_location="cpu")  # add weights_only=False if torch complains


@asynccontextmanager
async def lifespan(app: FastAPI):
    ckpt = load_checkpoint()
    cfg = ckpt["config"]
    input_vocab, output_vocab = ckpt["input_vocab"], ckpt["output_vocab"]
    device = torch.device("cpu")

    enc = BidirectionalEncoder(len(input_vocab), cfg["enc_emb_dim"], cfg["hidden_dim"],
                               cfg["num_layers"], cfg["dropout"])
    dec = AttentionDecoder(len(output_vocab), cfg["dec_emb_dim"], cfg["hidden_dim"],
                           cfg["hidden_dim"] * 2, cfg["num_layers"], cfg["dropout"])
    model = Seq2SeqG2P(enc, dec, device).to(device)
    model.load_state_dict(ckpt["model_state"])
    model.eval()

    state.update(
        model=model,
        input_vocab=input_vocab,
        inv_out=invert_vocab(output_vocab),
        device=device,
        max_len=cfg.get("max_decode_len", 120),
    )
    yield
    state.clear()


app = FastAPI(lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://phonemelab.thanachoteli-2006.workers.dev",
    ],
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(auth_routes.router)

def predict_word(word: str) -> str:
    unk = state["input_vocab"]["<UNK>"]
    ids = [state["input_vocab"].get(ch, unk) for ch in word]
    source = torch.tensor(ids, dtype=torch.long, device=state["device"]).unsqueeze(1)
    out_ids = state["model"].predict(source, SOS_IDX, EOS_IDX, state["max_len"])
    return tokens_to_rtgs([state["inv_out"].get(i, "?") for i in out_ids])


class ConvertRequest(BaseModel):
    text: str

@app.get("/api/health/db")
def db_health(db: Session = Depends(get_db)):
    db.execute(text("SELECT 1"))
    return {"db": "ok"}

# @app.get("/api/auth/register")
# def register():
#     return {"message": "Register endpoint"}

@app.post("/api/convert")
def convert(req: ConvertRequest):
    text = req.text.strip()
    if not text:
        raise HTTPException(status_code=400, detail="Empty input")

    return {"phonemes": predict_word(text)}