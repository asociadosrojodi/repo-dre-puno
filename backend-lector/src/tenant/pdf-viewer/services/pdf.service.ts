import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import { PDFDocument } from 'pdf-lib';
import { PdfMetadata, SplitPdfResponse } from '../models';

@Injectable()
export class PdfService {
  async readFile(pathFile: string) {
    const docmentAsBytes = await fs.promises.readFile(pathFile);
    const pdfDoc = await PDFDocument.load(docmentAsBytes, { ignoreEncryption: true });
    const pdfBytes = await pdfDoc.save();
    const base64 = Buffer.from(pdfBytes).toString('base64');
    return { base64, sizeBytes: pdfBytes.length };
  }

  //demo return per page
  splitPageBase64Format = async (page: number): Promise<SplitPdfResponse> => {
    const relativePathFile = './storage/1668028676695.pdf';
    const docmentAsBytes = await fs.promises.readFile(relativePathFile);
    const pdfDoc = await PDFDocument.load(docmentAsBytes, { ignoreEncryption: true });
    const numberOfPages = pdfDoc.getPages().length;
    const subDocument = await PDFDocument.create();
    const [copiedPage] = await subDocument.copyPages(pdfDoc, [page]);
    // const copiedPage = await subDocument.copyPages(pdfDoc, [page]);
    // for (const page of copiedPage) {
    //   subDocument.addPage(page);
    // }
    subDocument.addPage(copiedPage);
    const pdfBytes = await subDocument.save();
    const base64 = Buffer.from(pdfBytes).toString('base64');
    const metadata = this.getMetadata(pdfDoc);
    return {
      numPages: numberOfPages,
      metadata,
      base64,
    };
  };

  private getMetadata = (pdfDoc: PDFDocument): PdfMetadata => {
    return {
      title: pdfDoc.getTitle(),
      author: pdfDoc.getAuthor(),
      subject: pdfDoc.getSubject(),
      creator: pdfDoc.getCreator(),
      keywords: pdfDoc.getKeywords(),
      producer: pdfDoc.getProducer(),
      creationDate: pdfDoc.getCreationDate(),
      modificationDate: pdfDoc.getModificationDate(),
    };
  };
}
