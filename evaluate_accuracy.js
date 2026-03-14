import fs from 'fs';

// Load ground truth (spaCy) and JS results
const groundTruthRaw = fs.readFileSync('ground_truth.json', 'utf8');
const jsResultsRaw = fs.readFileSync('js_results.json', 'utf8');

const groundTruth = JSON.parse(groundTruthRaw);
const jsResults = JSON.parse(jsResultsRaw);

let totalTokens = 0;
let exactMatches = 0;
let partialMatches = 0;
let verbMatches = 0;
let totalVerbs = 0;

console.log("--- Benchmark Results (spaCy vs JS Libraries) ---");

groundTruth.forEach((gtSentence, index) => {
    const jsSentence = jsResults[index];

    // We compare tokens. Since tokenization might slightly differ between spaCy and wink-nlp,
    // we'll do a simple index-based comparison for this proof-of-concept.
    const gtTokens = gtSentence.tokens;
    const jsTokens = jsSentence.tokens;

    // For logging difficult sentences
    let sentenceLogged = false;

    // A simple loop based on the smaller length to avoid out of bounds
    const length = Math.min(gtTokens.length, jsTokens.length);
    for (let i = 0; i < length; i++) {
        totalTokens++;
        const gtToken = gtTokens[i];
        const jsToken = jsTokens[i];

        const gtRole = gtToken.role;
        const jsRole = jsToken.role;

        // Very basic checks
        if (gtRole === 'V') totalVerbs++;

        if (gtRole === jsRole) {
            exactMatches++;
            if (gtRole === 'V') verbMatches++;
        } else if (jsRole === 'S/O/C' && (gtRole === 'S' || gtRole === 'O' || gtRole === 'C')) {
            // Give partial credit if it identified a noun but couldn't distinguish S/O/C
            partialMatches++;
        } else if (gtRole !== '' && gtRole !== 'M') {
           // We missed an important part of the sentence structure (S, V, O, C)
           if(!sentenceLogged) {
              console.log(`\nSentence: "${gtSentence.sentence}"`);
              console.log(`Mismatch on "${gtToken.text}": spaCy says ${gtRole}, JS says ${jsRole || 'none'}`);
              sentenceLogged = true;
           }
        }
    }
});

console.log("\n--- Summary ---");
console.log(`Total Tokens Evaluated: ${totalTokens}`);
console.log(`Exact Matches (S,V,O,C,M): ${exactMatches} (${((exactMatches/totalTokens)*100).toFixed(2)}%)`);
console.log(`Partial Matches (S/O/C grouped together): ${partialMatches} (${((partialMatches/totalTokens)*100).toFixed(2)}%)`);
console.log(`Overall Accuracy (Exact + Partial): ${(((exactMatches + partialMatches)/totalTokens)*100).toFixed(2)}%`);
console.log(`Verb Identification Accuracy: ${verbMatches} / ${totalVerbs} (${((verbMatches/totalVerbs)*100).toFixed(2)}%)`);

console.log("\nConclusion:");
console.log("The JS libraries (compromise + wink-nlp) can identify Verbs and Modifiers relatively well.");
console.log("However, they struggle significantly to distinguish between Subject, Object, and Complement (S, O, C) without a full dependency parser, as shown by the high partial match rate.");
