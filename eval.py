"""
Step 5: measure accuracy. Edit questions.json with 30-50 questions whose answers
you verified in the PDFs, then run:  python eval.py

Each test is either:
  {"q": "...", "must_contain_any": ["word1", "word2"]}   -> pass if the answer has any of them
  {"q": "...", "expect_unknown": true}                  -> pass if the bot says it doesn't know
"""
import json
import time

from main import NOT_FOUND, answer

tests = json.load(open("questions.json", encoding="utf-8"))
passed = 0

for i, t in enumerate(tests, start=1):
    result = answer(t["q"])
    text = result["answer"].lower()
    if t.get("expect_unknown"):
        ok = result["answer"] == NOT_FOUND or "could not find" in text or "couldn't find" in text
    else:
        ok = any(k.lower() in text for k in t["must_contain_any"])
    passed += ok
    print(f"{i:>2}. {'PASS' if ok else 'FAIL'}  {t['q']}")
    time.sleep(5)  # stay under the free-tier requests-per-minute limit

print(f"\nAccuracy: {passed}/{len(tests)} = {100 * passed / len(tests):.0f}%")
