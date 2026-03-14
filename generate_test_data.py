import json
import urllib.request
import re

# Use a small set of complex sentences for testing (simulating a larger corpus)
sentences = [
    # 1. Complex Sentences (Relative Clauses, Subordinate Clauses)
    "The man who is wearing a blue shirt is my brother.",
    "I know the place where we first met.",
    "Although it was raining, they decided to go for a walk.",
    "She said that she would come to the party.",
    "The book which you lent me is very interesting.",
    # 2. Compound Sentences
    "I wanted to go to the beach, but it started to rain.",
    "You can take the bus, or you can walk.",
    # 3. Participial Constructions
    "Walking down the street, I saw an old friend.",
    "Seen from a distance, the island looks like a turtle.",
    "Having finished his homework, he went to bed.",
    # 4. Inversion
    "Never have I seen such a beautiful sunset.",
    "Hardly had I arrived when the phone rang.",
    "Only then did I understand what she meant.",
    # 5. Cleft Sentences
    "It was John who broke the window.",
    "It is this book that I want to read.",
    # 6. Passive Voice with complex structures
    "The house is said to have been built in the 18th century.",
    "The problem was solved by the student who came from Japan.",
    # 7. Sentences with Multiple Modifiers
    "The extremely tall man with a black hat quickly walked across the crowded street.",
    # 8. Sentences with To-Infinitive as Noun/Adjective/Adverb
    "To learn a new language is difficult.",
    "I have a lot of homework to do.",
    "He went to the store to buy some milk.",
    # 9. Gerunds
    "Reading books is my favorite hobby.",
    "He is good at playing the piano.",
    # 10. Omission
    "She likes apples, and I oranges.",
    "If possible, please send me the report by tomorrow.",
    # 11. Complex S-V-O-C
    "They elected him president of the club.",
    "I found the book very interesting.",
    "She made me happy.",
    "We consider this matter important.",
    # 12. Complex Dative (S-V-O-O)
    "He gave me a beautiful present.",
    "She taught the children English.",
    # 13. Noun clauses
    "What he said is true.",
    "I don't know whether he will come or not.",
    "The problem is that we don't have enough money.",
    # 14. Long and convoluted
    "Despite the fact that the company had been struggling for years, the new CEO, who had previously turned around several failing businesses, managed to increase profits by implementing a series of drastic cost-cutting measures, which were initially unpopular but ultimately successful.",
    "The theory of relativity, proposed by Albert Einstein in the early 20th century, completely changed our understanding of space and time, leading to numerous scientific advancements.",
]

# Write to test_data.json
with open('test_data.json', 'w') as f:
    json.dump(sentences, f, indent=2)

print(f"Generated {len(sentences)} test sentences in test_data.json")
