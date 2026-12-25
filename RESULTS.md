# Phase 1 production checks

Chromium at 360 × 800. Each PASS includes a sample result, clipboard action, download inspection, viewport overflow check and reset. Numbers are downloaded bytes. PDF checks include page count and reduced size for the synthetic scan. The route check includes sitemap coverage and tool metadata. Lighthouse is deferred to the final audit.

~~~

> kit@1.0.0 count
> node tests/count.mjs

{ unique: 25, remaining: 535, broken: [], routes: 43 }
Image 4
PDF & documents 4
Text & writing 2
Creator & social 5
Finance & calculators 3
Developer 4
Business 1
Education 0
Health & lifestyle 0
SEO & marketing 0
AI prompts 1
Units 1

> kit@1.0.0 test
> node tests/browser.mjs

PASS Image compressor 4385 jpg
PASS Merge PDF 1037 pdf
PASS QR generator 8301 png
PASS Word counter 39 txt
PASS Background remover 10664 png
PASS JSON formatter 12 txt
PASS EMI calculator 46 txt
PASS JPG to PDF 4393 pdf
PASS Compress PDF 152499 pdf
PASS Passport photo maker 4487 jpg
PASS Invoice generator 80 txt
PASS Password generator 18 txt
PASS YouTube thumbnail preview 2372 jpg
PASS Script timer 11 txt
PASS Teleprompter 11 txt
PASS AI image prompt generator 277 txt
PASS Resume builder 56 txt
PASS GST calculator 34 txt
PASS Age calculator 29 txt
PASS Unit converter 16 txt
PASS Base64 tool 8 txt
PASS Slug generator 11 txt
PASS Hashtag formatter 9 txt
PASS Subtitle converter 45 vtt
PASS Colour palette extractor 23 txt
Errors []
~~~
