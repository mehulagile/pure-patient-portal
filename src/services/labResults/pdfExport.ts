import html2canvas from "html2canvas";
import jsPDF from "jspdf";

interface ExportLabResultsPdfOptions {
  onBeforePrint: () => void;
  onAfterPrint: () => void;
  fileName?: string;
}

const RENDER_DELAY_MS = 2000;
const EXPORT_ROOT_SELECTOR = ".lab-print-root--export";
const PRINT_HEADER_SELECTOR = ".lab-print-page-header";
const PRINT_CATEGORY_SELECTOR = ".lab-print-category";

export const labResultsPdfExportService = {
  async exportLabResultsPdf(options: ExportLabResultsPdfOptions): Promise<void> {
    options.onBeforePrint();

    try {
      await new Promise<void>((resolve) => {
        window.setTimeout(() => resolve(), RENDER_DELAY_MS);
      });
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

      const exportRoot = document.querySelector(EXPORT_ROOT_SELECTOR);
      if (!(exportRoot instanceof HTMLElement)) {
        throw new Error("Printable lab result root not found.");
      }

      const pdf = new jsPDF("p", "mm", "a4");
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const printHeader = exportRoot.querySelector(PRINT_HEADER_SELECTOR);
      const categorySections = Array.from(exportRoot.querySelectorAll(PRINT_CATEGORY_SELECTOR));
      const paintPageBackground = (): void => {
        pdf.setFillColor(17, 17, 17);
        pdf.rect(0, 0, pageWidth, pageHeight, "F");
      };

      const renderSectionCanvas = async (
        categorySection: Element,
        includeHeader: boolean
      ): Promise<HTMLCanvasElement> => {
        const container = document.createElement("div");
        container.style.position = "fixed";
        container.style.left = "-10000px";
        container.style.top = "0";
        container.style.width = "1200px";
        container.style.padding = "24px";
        container.style.background = "#111111";
        container.style.color = "#ffeee9";
        container.style.zIndex = "-1";

        if (includeHeader && printHeader) {
          container.appendChild(printHeader.cloneNode(true));
        }
        container.appendChild(categorySection.cloneNode(true));
        document.body.appendChild(container);

        try {
          return await html2canvas(container, {
            backgroundColor: "#111111",
            scale: 2,
            useCORS: true,
            logging: false,
          });
        } finally {
          container.remove();
        }
      };

      for (let index = 0; index < categorySections.length; index += 1) {
        const sectionCanvas = await renderSectionCanvas(categorySections[index], index === 0);
        const sectionImageData = sectionCanvas.toDataURL("image/png");
        const imageWidth = pageWidth;
        const imageHeight = (sectionCanvas.height * imageWidth) / sectionCanvas.width;

        if (index > 0) {
          pdf.addPage();
        }
        paintPageBackground();

        if (imageHeight <= pageHeight) {
          pdf.addImage(sectionImageData, "PNG", 0, 0, imageWidth, imageHeight, undefined, "FAST");
          continue;
        }

        let remainingHeight = imageHeight;
        let positionY = 0;
        pdf.addImage(sectionImageData, "PNG", 0, positionY, imageWidth, imageHeight, undefined, "FAST");
        remainingHeight -= pageHeight;

        while (remainingHeight > 0) {
          positionY = remainingHeight - imageHeight;
          pdf.addPage();
          paintPageBackground();
          pdf.addImage(sectionImageData, "PNG", 0, positionY, imageWidth, imageHeight, undefined, "FAST");
          remainingHeight -= pageHeight;
        }
      }

      pdf.save(options.fileName ?? "PURE-lab-results.pdf");
    } finally {
      options.onAfterPrint();
    }
  },
};
