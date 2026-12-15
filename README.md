# Corrugo Chat: Box Quotation Assistant

**Live demo:** [box-quote-chatbot.vercel.app](https://box-quote-chatbot.vercel.app) · click **Start New Conversation** and describe a box

A chat front-end that turns a free-text enquiry ("RSC boxes 300x200x150 mm, 3 ply, 2000 pcs, 2 colours") into a confirmed specification and a costed quotation: board, conversion, profit and freight per 1,000, ups per sheet and sheets required.

> Showcase build. In production an LLM extracts the specification, a .NET costing engine prices it against live board rates, replies stream over SignalR, and quotes export as PDF. Here `src/lib/demo.ts` stands in: a regex extractor and a simplified costing formula, all in the browser. Sessions are kept in localStorage.

## What it does

- **Spec extraction** from plain text: size (mm/cm/inch), quantity (incl. "5k", "1 lakh"), colours, board grade, box style, finish.
- **Missing-field prompts** until the spec is complete, then a spec summary with Confirm / Modify.
- **Quotation card**: blank size from the box style, ups per sheet, sheet count with wastage and make-ready, cost per 1,000 and grand total.
- **Sessions** sidebar with conversation state.

## Production architecture (private)

ASP.NET Core API · LLM spec extraction with token accounting · costing engine over board, conversion and freight masters · SignalR hub · PDF quotations · file upload (enquiry PDFs / spreadsheets).

## Stack (this repo)

Next.js · React · TypeScript · Tailwind CSS · Axios

## Run locally

```bash
npm install
npm run dev
```

---

Built by [Jatin Chourasiya](https://jatinchourasiya.com).
