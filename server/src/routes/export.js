const express = require("express");
const PDFDocument = require("pdfkit");
const Transaction = require("../models/Transaction");
const { auth } = require("../middleware/auth");

const router = express.Router();

router.use(auth);

const getRangeStart = (range) => {
  const now = new Date();
  const start = new Date(now);
  switch (range) {
    case "hour":
      start.setHours(now.getHours() - 1);
      return start;
    case "week":
      start.setDate(now.getDate() - 7);
      return start;
    case "month":
      start.setMonth(now.getMonth() - 1);
      return start;
    case "year":
      start.setFullYear(now.getFullYear() - 1);
      return start;
    case "all":
    default:
      return null;
  }
};

const toCsv = (rows) => {
  const header = ["date", "type", "amount", "category", "account", "note"];
  const escape = (value) => {
    const str = String(value ?? "");
    if (str.includes(",") || str.includes('"') || str.includes("\n")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const lines = [header.join(",")];
  for (const row of rows) {
    lines.push(
      [
        row.date ? new Date(row.date).toISOString() : "",
        row.type,
        row.amount,
        row.category,
        row.account,
        row.note || "",
      ]
        .map(escape)
        .join(",")
    );
  }
  return lines.join("\n");
};

router.get("/", async (req, res) => {
  try {
    const format = String(req.query.format || "csv").toLowerCase();
    const range = String(req.query.range || "all").toLowerCase();
    const start = getRangeStart(range);

    const filter = { userId: req.user.id };
    if (start) {
      filter.date = { $gte: start };
    }

    const items = await Transaction.find(filter)
      .sort({ date: -1 })
      .lean();

    const itemsAsc = [...items].sort((a, b) => {
      const ad = new Date(a.date).getTime();
      const bd = new Date(b.date).getTime();
      if (ad !== bd) return ad - bd;
      const ac = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const bc = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      if (ac !== bc) return ac - bc;
      return String(a._id).localeCompare(String(b._id));
    });
    const balanceById = new Map();
    let running = 0;
    for (const item of itemsAsc) {
      const prev = running;
      const delta = item.type === "income" ? Number(item.amount) : -Number(item.amount);
      running = prev + delta;
      balanceById.set(String(item._id), { prev, next: running });
    }

    if (format === "pdf") {
      const doc = new PDFDocument({ margin: 40 });
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="transactions-${range}.pdf"`
      );
      doc.pipe(res);

      const pageWidth = doc.page.width - doc.page.margins.left - doc.page.margins.right;
      const startX = doc.page.margins.left;

      doc.fontSize(18).fillColor("#111").text("Transactions Export", { align: "left" });
      doc
        .fontSize(10)
        .fillColor("#666")
        .text(`Range: ${range}  |  Total: ${items.length}`, { align: "left" });
      doc.moveDown(0.8);

      const columns = [
        { key: "date", label: "Date", width: 70 },
        { key: "type", label: "Type", width: 55 },
        { key: "category", label: "Category", width: 110 },
        { key: "account", label: "Account", width: 110 },
        { key: "amount", label: "Amount", width: 70 },
        { key: "balance", label: "Balance", width: 90 },
      ];
      // Note removed to keep single-line rows

      const rowPadding = 0;
      const headerHeight = 22;

      const drawHeader = (y) => {
        doc
          .fillColor("#fafafa")
          .rect(startX, y, pageWidth, headerHeight)
          .fill();
        doc
          .strokeColor("#e2e2e2")
          .rect(startX, y, pageWidth, headerHeight)
          .stroke();
        let x = startX;
        doc.fontSize(9).fillColor("#333");
        columns.forEach((col) => {
          const pad = col.key === "account" ? 0 : 1;
          doc.text(col.label, x + pad, y + 6, { width: col.width - pad * 2, ellipsis: true });
          x += col.width;
        });
        return y + headerHeight;
      };

      const calcRowHeight = () => 16 + rowPadding;

      const drawRow = (row, y) => {
        const rowHeight = calcRowHeight(row);
        const isTransfer = String(row.category || "").toLowerCase() === "transfer";
        const isIncome = String(row.type || "").toLowerCase() === "income";
        const rowFill = isTransfer ? "#f1f3f5" : isIncome ? "#ecfdf3" : "#fef2f2";
        doc.fillColor(rowFill).rect(startX, y, pageWidth, rowHeight).fill();
        doc.strokeColor("#ededed").rect(startX, y, pageWidth, rowHeight).stroke();
        let x = startX;
        doc.fontSize(8).fillColor("#111");
        columns.forEach((col) => {
          const value = row[col.key] ?? "";
          const pad = col.key === "account" ? 0 : 1;
          doc.fillColor("#111");
          doc.text(String(value), x + pad, y + 4, {
            width: col.width - pad * 2,
            lineBreak: false,
          });
          x += col.width;
        });
        return y + rowHeight;
      };

      let cursorY = drawHeader(doc.y);

      itemsAsc.forEach((item, idx) => {
        const bal = balanceById.get(String(item._id)) || { prev: 0, next: 0 };
        const row = {
          date: item.date ? new Date(item.date).toISOString().slice(0, 10) : "",
          type: item.type,
          category: item.category,
          account: item.account,
          amount: `BDT ${Number(item.amount).toFixed(2)}`,
          balance: `BDT ${bal.prev.toFixed(2)} -> ${bal.next.toFixed(2)}`,
        };
        const rowHeight = calcRowHeight(row);
        const bottom = doc.page.height - doc.page.margins.bottom;
        if (cursorY + rowHeight > bottom) {
          doc.addPage();
          cursorY = drawHeader(doc.page.margins.top);
        }
        cursorY = drawRow(row, cursorY);
      });

      doc.end();
      return;
    }

    const csv = toCsv(items);
    res.setHeader("Content-Type", "text/csv");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="transactions-${range}.csv"`
    );
    return res.send(csv);
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
