import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
const mysql = require('mysql2/promise');
@Injectable()
export class MysqlService {
  con: any;

  constructor(private readonly configService: ConfigService) {
    const passoword = this.configService.get<string | null>('DATABASE_PASSWORD');
    const passwordParse = passoword === 'null' ? null : passoword.toString();
    this.con = mysql.createConnection({
      host: this.configService.get<string>('DATABASE_HOST'),
      user: this.configService.get<string>('DATABASE_USERNAME'),
      password: passwordParse,
      database: this.configService.get<string>('DATABASE_INSTITUTION'),
    });
  }

  async create(databaseName: string) {
    this.con.connect(function (err) {
      console.log('[create database in MySql] - block BEGIN ');
      if (err) throw new BadRequestException(err);
      this.con.query('create database ' + databaseName, function (err, result) {
        if (err) throw new BadRequestException(err);
        console.log(result);
      });
      this.con.end();

      console.log('[create database in MySql] - block END');
    });
  }
}
