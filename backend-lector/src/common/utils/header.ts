export class HeaderHelper {
  static subdomain = (origin: string) => {
    const [, , subdomain] = origin.split('.').reverse();
    if (!subdomain) return null;
    return subdomain.replace('http://', '').replace('https://', '');
  };

  static convertType = function <T>(value: T) {
    try {
      return new Function('return ' + value + ';')();
    } catch (e) {
      return value;
    }
  };

  static removeProtocol(url: string) {
    return url.replace('http://', '').replace('https://', '');
  }
}
