export class ReportUtility {

  static getAutors(autors: string): string[] {
    let list :string [] = []
    const tmp1 = ReportUtility.getListfromString(autors)
    const tmp = tmp1.map(author => [...ReportUtility.getListfromString(author, ';')])
    tmp.forEach((authors) => {
      list = list.concat(authors.filter(author => author.trim() !== ''))
    })
    return list
  }

  static getListfromString(autors: string, separator: string = ','): string[] {
    if (!autors) {
      return [];
    }
    const list = autors.split(separator);
    return list.map(author => author.trim().replace(/^\.+|\.+$/g, ''));
  }

  static transforNumToOrdinal(num: number): string {
    const sufijos = ["º", "er", "do", "ro", "to", "to", "to", "mo", "vo", "no"];
    const excepciones : {[keyof : number]: string} = { 1: "er", 2: "do", 3: "ro", 4: "to" };

    if (num >= 1 && num <= 4) {
        return num + excepciones[num];
    }
    return num + sufijos[num % 10] || sufijos[0];
  }

  static getBgColor() {
    // list colors using tailwild colors class
    const colors = [
      'bg-blue-500',
      'bg-red-500',
      'bg-green-500',
      'bg-yellow-500',
      'bg-pink-500',
      'bg-purple-500',
      'bg-indigo-500',
      'bg-gray-500',
      'bg-blue-400',
      'bg-red-400',
      'bg-green-400',
      'bg-yellow-400',
      'bg-pink-400',
      'bg-purple-400',
      'bg-indigo-400',
      'bg-gray-400',
      'bg-blue-300',
      'bg-red-300',
    ];

    return colors[Math.floor(Math.random() * colors.length)];
  }
}