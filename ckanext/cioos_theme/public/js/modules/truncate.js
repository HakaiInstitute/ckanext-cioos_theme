/* Truncate the element this module is attached to, with a read more/less
 * toggle. Options come from the element's own data- attributes and are passed
 * straight through to jQuery.truncate.
 *
 * This used to look up `.notes` directly rather than using `this.el`, which
 * had two consequences: nothing but the dataset description could ever be
 * truncated, and on a page where the module was attached more than once every
 * instance re-truncated the same block, nesting a fresh pair of read
 * more/less links inside the previous one each time.
 */
ckan.module('truncate', function (jQuery) {
  return {
    initialize: function() {
      $.proxyAll(this, /_on/);
      this.el.ready(this._onReady);
    },

    _onReady: function() {
      var options = this.el.data();
      delete options.module;
      this.el.truncate(options);
    },

    teardown: function () {
      // Called before a module is removed from the page.
    }

  };
});
