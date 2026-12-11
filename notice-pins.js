(() => {
  const attribute = 'data-sms-home-notice-pins';
  const open = XMLHttpRequest.prototype.open;

  function isNoticeList(url) {
    const endpoint = new URL(url, location.href);
    return endpoint.origin === location.origin && endpoint.pathname === '/api/internal-information/list';
  }

  function readPins() {
    if (this.status !== 200 || !isNoticeList(this.responseURL)) return;
    let response;
    try {
      response = this.responseType === 'json' ? this.response : JSON.parse(this.responseText);
    } catch {
      return;
    }
    const records = response?.data?.content ?? response?.data;
    if (!Array.isArray(records)) return;
    const pins = records.filter((record) => record?.pinned && typeof record.title === 'string')
      .map((record) => [record.title, record.publishTime || record.createTime]);
    document.documentElement?.setAttribute(attribute, JSON.stringify(pins));
  }

  // The homepage uses this response but leaves the pinned flag out of its rendered rows.
  XMLHttpRequest.prototype.open = function (method, url) {
    const result = open.apply(this, arguments);
    this.removeEventListener('load', readPins);
    if (location.pathname === '/schedule' && method.toUpperCase() === 'GET' && isNoticeList(url)) {
      this.addEventListener('load', readPins, { once: true });
    }
    return result;
  };
})();
