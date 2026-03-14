import fs from 'fs';
import nlp from 'compromise';
import winkNLP from 'wink-nlp';
import model from 'wink-eng-lite-web-model';

// Initialize wink-nlp
const wink = winkNLP(model);

// Load test data
const testDataRaw = fs.readFileSync('test_data.json', 'utf8');
const sentences = JSON.parse(testDataRaw);

const results = [];

sentences.forEach((sentence) => {
    // 1. Analyze with Compromise
    const docCompromise = nlp(sentence);
    // 2. Analyze with wink-nlp
    const docWink = wink.readDoc(sentence);

    // Compromise gives us chunks (Noun Phrases, Verb Phrases, etc.)
    const terms = docCompromise.terms().json();

    // Wink-nlp gives us dependency parsing (lighter version than spaCy, but useful)
    const tokensWink = docWink.tokens().out(wink.its.detail);

    let tokens_info = [];

    // We'll primarily use wink-nlp for dependency tags to guess SVOCM
    // similar to the python script
    tokensWink.forEach((token, index) => {
        let role = "";
        const pos = token.pos || '';

        // Very basic heuristic SVOCM mapping using POS and Compromise/Wink tags
        // This is exactly what we want to benchmark against spaCy!

        if (pos === 'PRP' || pos === 'NN' || pos === 'NNS' || pos === 'NNP' || pos === 'NNPS') {
           // We need to guess if it's Subject or Object based on position relative to Verb.
           // Compromise can help identify Subjects vs Objects
           // Let's do a simplified version: if it's before the main verb, it's S, otherwise O or C.
           role = "S/O/C"; // Difficult to determine perfectly without full dependency tree
        } else if (pos.startsWith('VB')) {
            role = "V";
        } else if (pos === 'JJ' || pos === 'RB' || pos === 'IN' || pos === 'DT') {
            role = "M";
        }

        tokens_info.push({
            text: token.value,
            pos: pos,
            role: role // Incomplete and simplistic, but let's see how it compares
        });
    });

    results.push({
        sentence: sentence,
        tokens: tokens_info,
        compromise_terms: terms,
    });
});

fs.writeFileSync('js_results.json', JSON.stringify(results, null, 2));
console.log(`Generated js_results.json with ${results.length} parsed sentences.`);
