// translatePDF.js

const fs = require("fs-extra");
const pdfParse = require("pdf-parse");
const { PDFDocument, StandardFonts } = require("pdf-lib");
const { translate } = require("@vitalets/google-translate-api");

const INPUT_PDF = "./korean.pdf";
const OUTPUT_PDF = "./translated-output.pdf";


async function extractText() {

  console.log("Extracting Korean text from PDF...");

  const dataBuffer = await fs.readFile(INPUT_PDF);

  const data = await pdfParse(dataBuffer);

  const text = data.text;

  console.log("Extraction completed");

  return text;
}


async function translateText(text) {

  console.log("Translating Korean → English...");

  const result = await translate(text, {
    from: "ko",
    to: "en"
  });

  console.log("Translation completed");

  return result.text;
}


async function createTranslatedPDF(translatedText) {

  console.log("Creating translated PDF...");

  const pdfDoc = await PDFDocument.create();

  const page = pdfDoc.addPage([600, 800]);

  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

  const fontSize = 12;

  const lines = translatedText.split("\n");

  let y = 750;

  for (const line of lines) {

    page.drawText(line, {
      x: 50,
      y: y,
      size: fontSize,
      font: font
    });

    y -= 18;

    if (y < 50) {
      const newPage = pdfDoc.addPage([600, 800]);
      y = 750;
    }

  }

  const pdfBytes = await pdfDoc.save();

  await fs.writeFile(OUTPUT_PDF, pdfBytes);

  console.log("Translated PDF saved:", OUTPUT_PDF);

}


async function runTranslationPipeline() {

  try {

    const extractedText = await extractText();

    const translatedText = await translateText(extractedText);

    await createTranslatedPDF(translatedText);

    console.log("Quest 3 completed successfully");

  } catch (error) {

    console.error("Translation pipeline failed:", error);

  }

}

runTranslationPipeline();