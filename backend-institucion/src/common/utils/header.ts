export class HeaderHelper {
  static subdomain = (origin: string) => {
    const [subdomain, ...more] = origin.split('.');
    if (!subdomain) return null;
    return HeaderHelper.removeProtocol(subdomain);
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
