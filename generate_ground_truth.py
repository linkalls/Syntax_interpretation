import json
import spacy
from typing import Dict, Any, List

# Load the spaCy model
nlp = spacy.load("en_core_web_sm")

def extract_svocm(doc) -> List[Dict[str, Any]]:
    tokens_info = []

    for token in doc:
        # Simplistic mapping of spaCy dependencies to S, V, O, C, M
        role = ""

        # Subjects (S)
        if "subj" in token.dep_:
            role = "S"
        # Verbs (V)
        elif token.pos_ == "VERB" or token.pos_ == "AUX":
             # Avoid auxiliary verbs in complex forms if a root verb exists, but keep it simple for now
             role = "V"
        # Objects (O)
        elif "obj" in token.dep_ or token.dep_ == "dative":
            role = "O"
        # Complements (C)
        elif "comp" in token.dep_ or token.dep_ == "attr" or token.dep_ == "acomp":
            role = "C"
        # Modifiers (M)
        elif token.dep_ in ["amod", "advmod", "prep", "pobj", "det", "poss", "nummod", "npadvmod", "relcl", "advcl", "mark"]:
            role = "M"

        info = {
            "text": token.text,
            "lemma": token.lemma_,
            "pos": token.pos_,
            "tag": token.tag_,
            "dep": token.dep_,
            "head_text": token.head.text,
            "head_pos": token.head.pos_,
            "role": role # Custom SVOCM tag
        }
        tokens_info.append(info)
    return tokens_info

def process_sentences(filepath="test_data.json", output_filepath="ground_truth.json"):
    with open(filepath, "r") as f:
        sentences = json.load(f)

    results = []
    for sentence in sentences:
        doc = nlp(sentence)
        tokens_info = extract_svocm(doc)

        # Simple string representation for visual check
        svoc_str = " ".join([f"{t['text']}({t['role']})" if t['role'] else t['text'] for t in tokens_info])

        results.append({
            "sentence": sentence,
            "svoc_str": svoc_str,
            "tokens": tokens_info
        })

    with open(output_filepath, "w") as f:
        json.dump(results, f, indent=2)

if __name__ == "__main__":
    process_sentences()
    print("Generated ground_truth.json")
