export class Srt {
  static cleanSrt(srt: string) {
    srt = srt.toLowerCase();
    srt = srt.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    srt = srt.replace(/[^a-zA-Z0-9]/g, '');
    srt = srt.replace(/[\s+]/g, '');
    srt = srt.replace('.', '_');
    return srt;
  }

  static queryInLine = (query: string) => {
    return query.replace(/\n/g, '').replace(/\s+/g, ' ');
  };
}
