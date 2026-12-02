import { Injectable, NotFoundException } from '@nestjs/common';
import * as fs from 'fs';
import { PDFDocument } from 'pdf-lib';
import { pdfToPng } from 'pdf-to-png-converter';

@Injectable()
export class StorageService {
  private readonly basePath = './storage/';
  async saveFile(folderPath: string, buffer: Buffer, name: string, extension: string) {
    const path = this.basePath + folderPath;
    await this.verifyDirectory(path);
    const fileName = `${name}.${extension}`;
    const pathFile = path + '/' + fileName;

    try {
      fs.writeFileSync(pathFile, buffer);
    } catch (error) {
      throw new NotFoundException(error.message);
    }

    return folderPath + '/' + fileName;
  }

  async extractFirstPage(pathFile: string) {
    const newFilePdf = await PDFDocument.create();

    const filePDF = await PDFDocument.load(fs.readFileSync(pathFile), { ignoreEncryption: true });
    const [firstPage] = await newFilePdf.copyPages(filePDF, [0]);
    newFilePdf.addPage(firstPage);
    const newPdf = await newFilePdf.save();
    const buffer = Buffer.from(newPdf);

    return buffer;
  }

  async generateFront(relativePath: string, name: string) {

    const pathFile = this.basePath + relativePath;

    const { exists, message } = await this.checkFile(pathFile);

    if (!exists) {
      throw new NotFoundException(message);
    }

    try {
      const bufferFirstPage = await this.extractFirstPage(pathFile);
      const newImg = await pdfToPng(bufferFirstPage);
      const buffer = newImg[0].content;
      return await this.saveFile('front', buffer, name, 'png');
    } catch (error) {
      throw new NotFoundException(error.message);
    }
  }

  async verifyDirectory(path: string) {
    if (!fs.existsSync(path)) {
      fs.mkdirSync(path, { recursive: true });
    }
  }

  async checkFile(pathFile: string) {
    let exists = true;
    let message: string;

    if (!fs.existsSync(pathFile)) {
      exists = false;
      message = `${pathFile} El archivo no existe!!`;
    }

    return { exists, message };
  }

  async delete(relativePath: string) {
    const pathFile = this.basePath + relativePath;

    let { exists, message } = await this.checkFile(pathFile);

    if (exists) {
      fs.unlink(pathFile, (err) => {
        if (err) {
          throw new NotFoundException(err.message);
        }
      });
      message = `${pathFile} Archivo eliminado!!`;
    }
  }

  async getFile(relativePath: string) {
    const pathFile = this.basePath + relativePath;

    const { exists, message } = await this.checkFile(pathFile);

    if (!exists) {
      throw new NotFoundException(message);
    }

    return fs.readFileSync(pathFile);
  }
}
