import { Injectable, NotFoundException } from '@nestjs/common';
import * as fs from 'fs';
import { PDFDocument } from 'pdf-lib';
import { FileEntity } from '@/tenant/book/entities/file.entity';
import * as pdfjsLib from 'pdfjs-dist';
import { fromPath } from 'pdf2pic';
import { WriteImageResponse } from 'pdf2pic/dist/types/writeImageResponse';
import axios from 'axios';
import { Response } from 'express';

@Injectable()
export class StorageService {
  private readonly basePath = './storage/';

  async save(params: { folderPath: string; buffer: Buffer; name: string; extension: string }) {
    await this.verifyDirectory(params.folderPath);
    const fileName = `${params.name}.${params.extension}`;
    const pathFile = params.folderPath + '/' + fileName;
    try {
      fs.writeFileSync(pathFile, params.buffer);
      console.log(pathFile, 'Archivo guardado!!');
    } catch (error) {
      console.log('error:', error);
      throw new NotFoundException(error.message);
    }
    return params.folderPath + '/' + fileName;
  }

  async destroy(params: { path: string }) {
    const pathFile = params.path;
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

  async saveFile(folderPath: string, buffer: Buffer, name: string, extension: string) {
    const path = this.basePath + folderPath;
    await this.verifyDirectory(path);
    const fileName = `${name}.${extension}`;
    const pathFile = path + '/' + fileName;

    try {
      fs.writeFileSync(pathFile, buffer);
      console.log(pathFile, 'Archivo guardado!!');
    } catch (error) {
      throw new NotFoundException(error.message);
    }

    return folderPath + '/' + fileName;
  }

  async extractFirstPage(pathFile: string) {
    const newFilePdf = await PDFDocument.create();

    const bufferPdf = fs.readFileSync(pathFile);

    const filePDF = await PDFDocument.load(bufferPdf, { ignoreEncryption: true });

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

    const pageToConvertAsImage = 1;
    const options = {
      density: 100,
      saveFilename: name,
      savePath: this.basePath + '/front',
      format: "png",
      width: 768,
      height: 512
    };
    const convert = fromPath(pathFile, options);

    const resultConvertImage: WriteImageResponse = await convert(pageToConvertAsImage)

    console.log({ resultConvertImage })

    return resultConvertImage.path
  }

  async verifyDirectory(path: string) {
    if (!fs.existsSync(path)) {
      fs.mkdirSync(path, { recursive: true });
    }
  }

  async checkFile(pathFile: string) {
    const relativePath = pathFile.substring(this.basePath.length, pathFile.length);

    let exists = false;
    let message = `${pathFile} El archivo no existe!!`;

    if (relativePath != '' && fs.existsSync(pathFile)) {
      exists = true;
      message = `${pathFile} Archivo encontrado!!`;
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

    console.log(message);
  }

  async getFile(relativePath: string) {
    const pathFile = this.basePath + relativePath;

    const { exists, message } = await this.checkFile(pathFile);

    if (!exists) {
      if (relativePath.startsWith('logo/')) {
        const fileName = relativePath.substring(relativePath.lastIndexOf('/') + 1, relativePath.lastIndexOf('.'));
        const extension = relativePath.substring(relativePath.lastIndexOf('.') + 1);
        const serverUrl = process.env.APP_SERVER_ADMIN;
        try {
          const response = await axios.get(serverUrl + "/api/storage/getFile?url=logo/" + fileName + '.' + extension, { responseType: 'arraybuffer' });
          const buffer = Buffer.from(response.data, 'binary');
          const folderPath = './storage/logo';
          await this.save({ folderPath, buffer, name: fileName, extension: extension });

          return fs.readFileSync(folderPath + '/' + fileName + '.' + extension);
        } catch {
          throw new NotFoundException(message);
        }
      } else {
        throw new NotFoundException(message);
      }
    }
    return fs.readFileSync(pathFile);
  }

  async sendFileAsStream(relativePath: string, res: Response) {
    const pathFile = this.basePath + relativePath;

    const { exists, message } = await this.checkFile(pathFile);

    if (!exists) {
      throw new NotFoundException(message);
    }

    // Configurar encabezados para PDF
    res.header('Content-Type', 'application/pdf');
    res.header('Content-Disposition', 'inline; filename=libro.pdf'); // o attachment si quieres forzar descarga

    // Crear stream de lectura y enviar al cliente
    const readStream = fs.createReadStream(pathFile);
    readStream.pipe(res);

    readStream.on('error', (err) => {
      console.error('Error leyendo el archivo:', err);
      res.status(500).send('Error al leer el archivo');
    });
  }

  async getFileBase64(relativePath: string) {
    const pathFile = this.basePath + relativePath;

    const { exists, message } = await this.checkFile(pathFile);

    if (!exists) {
      throw new NotFoundException(message);
    }

    return fs.readFileSync(pathFile, { encoding: 'base64' });
  }

  // TODO: Extraer texto de las paginas
  async extractionText(file: FileEntity) {
    const pathFile = this.basePath + file.file;

    const { exists, message } = await this.checkFile(pathFile);

    if (!exists) {
      // throw new NotFoundException(message);
      return null;
    }

    try {
      const result = await this.extractAllTextOfPdfjsDocument(pathFile);
      const data = result.map((value) => ({
        fileId: file.id,
        page: value.pageNum,
        content: value.pageText,
        formattedContent: value.pageText,
      }));
      return data;
    } catch (error) {
      console.log({ error });
    }
  }

  extractAllTextOfPdfjsDocument = async (
    src: string,
  ): Promise<{ pageNum: number; pageText: string }[]> => {
    const pages: {
      pageNum: number;
      pageText: string;
    }[] = [];
    const pdfDoc = await pdfjsLib.getDocument(src).promise;
    for (var pageNum = 1; pageNum <= pdfDoc.numPages; pageNum++) {
      const page = await pdfDoc.getPage(pageNum);
      const pageText = (await page.getTextContent()).items
        .reduce((prev, item) => {
          if ('str' in item) prev.push(item.str);
          return prev;
        }, <string[]>[])
        .join(' ');
      if (pageText && pageText !== '')
        pages.push({
          pageNum,
          pageText,
        });
    }

    return pages;
  };

  // Función de prueba
  async extractTextFromPDF(filePathPDF: string) {
    const pdf = await pdfjsLib.getDocument(filePathPDF).promise;

    let pages = [];

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const text = content.items.map((item) => item['str']).join(' ');
      pages.push({
        numPage: i,
        content: text,
      });
    }

    return pages;
  }

  async saveFileByChunks(
    file: Express.Multer.File,
    totalChunks: number,
    currentChunk: number,
    newName: string,
    filePath: string,
    fileExtension: string,
    fileName?: string,
  ) {
    const chunk = file.buffer;
    let relativePath: string;

    if (currentChunk === 0) {
      fileName = [newName, fileExtension].join('.');
      relativePath = [filePath, fileName].join('/');

      const path = this.basePath + relativePath;

      fs.writeFileSync(path, chunk);
    } else if (currentChunk < totalChunks) {
      if (!fileName) {
        throw new Error('¡FileName requerido!');
      }

      relativePath = [filePath, fileName].join('/');
      const path = this.basePath + relativePath;

      try {
        fs.accessSync(path);
        fs.appendFileSync(path, chunk);
        console.log(path, 'Archivo guardado!!');
      } catch (error) {
        throw new Error(`¡Archivo inaccesible!: ${error}`);
      }
    }

    return { relativePathPdf: relativePath, name: fileName };
  }
}
