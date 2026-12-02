export class Srt {
  static cleanSrt(srt: string) {
    srt = srt.toLowerCase();
    srt = srt.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    srt = srt.replace(/[^a-zA-Z0-9]/g, '');
    srt = srt.replace(/[\s+]/g, '');
    return srt;
  }

  static toCamelCase(sentence: string) {
    const words = sentence.split(' ');
    const capitalizedWords = [];

    for (let word of words) {
      if (word.length > 0) {
        const firstLetter = word[0].toUpperCase();
        const restOfWord = word.slice(1).toLowerCase();
        const capitalizedWord = firstLetter + restOfWord;
        capitalizedWords.push(capitalizedWord);
      }
    }
    return capitalizedWords.join(' ');
  }

  static toLowerCase(words: string) {
    return words.toLowerCase().trim();
  }

  static toUpperCase(words: string) {
    return words.toUpperCase().trim();
  }

  static queryInLine = (query: string) => {
    return query.replace(/\n/g, '').replace(/\s+/g, ' ');
  };
}
