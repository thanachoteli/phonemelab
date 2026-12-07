import torch
import torch.nn as nn

SPECIAL = {"<PAD>": 0, "<SOS>": 1, "<EOS>": 2, "<UNK>": 3}
SOS_IDX, EOS_IDX = SPECIAL["<SOS>"], SPECIAL["<EOS>"]


def invert_vocab(vocab):
    return {v: k for k, v in vocab.items()}


def tokens_to_rtgs(tokens):
    out, pos = [], 0
    for t in tokens:
        if t == "|":
            out.append("|")
            pos = 0
        else:
            out.append(("-" if pos else "") + t)
            pos += 1
    return "".join(out)


class BidirectionalEncoder(nn.Module):
    def __init__(self, input_vocab_size, embedding_dim, hidden_dim, num_layers=2, dropout=0.3):
        super().__init__()
        self.hidden_dim = hidden_dim
        self.num_layers = num_layers
        self.embedding = nn.Embedding(input_vocab_size, embedding_dim, padding_idx=0)
        self.dropout = nn.Dropout(dropout)
        self.lstm = nn.LSTM(
            embedding_dim, hidden_dim, num_layers=num_layers, bidirectional=True,
            dropout=dropout if num_layers > 1 else 0.0, batch_first=False,
        )
        self.fc_hidden = nn.Linear(hidden_dim * 2, hidden_dim)
        self.fc_cell = nn.Linear(hidden_dim * 2, hidden_dim)

    def forward(self, x):
        embedded = self.dropout(self.embedding(x))
        outputs, (hidden, cell) = self.lstm(embedded)
        hidden = hidden.view(self.num_layers, 2, -1, self.hidden_dim)
        cell = cell.view(self.num_layers, 2, -1, self.hidden_dim)
        hidden = torch.tanh(self.fc_hidden(torch.cat([hidden[:, 0], hidden[:, 1]], dim=-1)))
        cell = torch.tanh(self.fc_cell(torch.cat([cell[:, 0], cell[:, 1]], dim=-1)))
        return outputs, hidden, cell


class BahdanauAttention(nn.Module):
    def __init__(self, hidden_dim, enc_output_dim):
        super().__init__()
        self.W_dec = nn.Linear(hidden_dim, hidden_dim, bias=False)
        self.W_enc = nn.Linear(enc_output_dim, hidden_dim, bias=False)
        self.v = nn.Linear(hidden_dim, 1, bias=False)

    def forward(self, decoder_hidden, encoder_outputs):
        dec = self.W_dec(decoder_hidden).unsqueeze(1)
        enc = self.W_enc(encoder_outputs.permute(1, 0, 2))
        scores = self.v(torch.tanh(enc + dec)).squeeze(-1)
        weights = torch.softmax(scores, dim=1)
        context = torch.bmm(weights.unsqueeze(1), encoder_outputs.permute(1, 0, 2)).squeeze(1)
        return context, weights


class AttentionDecoder(nn.Module):
    def __init__(self, output_vocab_size, embedding_dim, hidden_dim, enc_output_dim,
                 num_layers=2, dropout=0.3):
        super().__init__()
        self.output_vocab_size = output_vocab_size
        self.hidden_dim = hidden_dim
        self.num_layers = num_layers
        self.embedding = nn.Embedding(output_vocab_size, embedding_dim, padding_idx=0)
        self.dropout = nn.Dropout(dropout)
        self.attention = BahdanauAttention(hidden_dim, enc_output_dim)
        self.lstm = nn.LSTM(
            embedding_dim + enc_output_dim, hidden_dim, num_layers=num_layers,
            dropout=dropout if num_layers > 1 else 0.0, batch_first=False,
        )
        self.fc_out = nn.Linear(hidden_dim + enc_output_dim + embedding_dim, output_vocab_size)

    def forward(self, x, hidden, cell, encoder_outputs):
        x = x.unsqueeze(0)
        embedded = self.dropout(self.embedding(x))
        context, attn_weights = self.attention(hidden[-1], encoder_outputs)
        lstm_input = torch.cat([embedded, context.unsqueeze(0)], dim=-1)
        output, (hidden, cell) = self.lstm(lstm_input, (hidden, cell))
        prediction = self.fc_out(
            torch.cat([output.squeeze(0), context, embedded.squeeze(0)], dim=-1)
        )
        return prediction, hidden, cell, attn_weights


class Seq2SeqG2P(nn.Module):
    def __init__(self, encoder, decoder, device):
        super().__init__()
        self.encoder = encoder
        self.decoder = decoder
        self.device = device

    @torch.no_grad()
    def predict(self, source, sos_idx, eos_idx, max_length=50):
        self.eval()
        encoder_outputs, hidden, cell = self.encoder(source)
        inp = torch.tensor([sos_idx], dtype=torch.long, device=self.device)
        predictions = []
        for _ in range(max_length):
            prediction, hidden, cell, _ = self.decoder(inp, hidden, cell, encoder_outputs)
            token = prediction.argmax(1).item()
            if token == eos_idx:
                break
            predictions.append(token)
            inp = prediction.argmax(1)
        return predictions