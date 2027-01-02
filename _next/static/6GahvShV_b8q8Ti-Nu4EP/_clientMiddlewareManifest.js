self.__MIDDLEWARE_MATCHERS = [
  {
    "regexp": "^\\/taqs(?:\\/(_next\\/data\\/[^/]{1,}))?(?:\\/(\\/?index|\\/?index\\.json|\\/?index(?:\\.rsc|\\.segments\\/.+\\.segment\\.rsc)))?[\\/#\\?]?$",
    "originalSource": "/"
  },
  {
    "regexp": "^\\/taqs(?:\\/(_next\\/data\\/[^/]{1,}))?\\/accuracy(\\.json|\\.rsc|\\.segments\\/.+\\.segment\\.rsc)?[\\/#\\?]?$",
    "originalSource": "/accuracy"
  },
  {
    "regexp": "^\\/taqs(?:\\/(_next\\/data\\/[^/]{1,}))?\\/sources(\\.json|\\.rsc|\\.segments\\/.+\\.segment\\.rsc)?[\\/#\\?]?$",
    "originalSource": "/sources"
  },
  {
    "regexp": "^\\/taqs(?:\\/(_next\\/data\\/[^/]{1,}))?\\/de(\\.json|\\.rsc|\\.segments\\/.+\\.segment\\.rsc)?[\\/#\\?]?$",
    "originalSource": "/de"
  },
  {
    "regexp": "^\\/taqs(?:\\/(_next\\/data\\/[^/]{1,}))?\\/de\\/de(\\.json|\\.rsc|\\.segments\\/.+\\.segment\\.rsc)?[\\/#\\?]?$",
    "originalSource": "/de/de"
  },
  {
    "regexp": "^\\/taqs(?:\\/(_next\\/data\\/[^/]{1,}))?\\/en(\\.json|\\.rsc|\\.segments\\/.+\\.segment\\.rsc)?[\\/#\\?]?$",
    "originalSource": "/en"
  },
  {
    "regexp": "^\\/taqs(?:\\/(_next\\/data\\/[^/]{1,}))?\\/en\\/accuracy(\\.json|\\.rsc|\\.segments\\/.+\\.segment\\.rsc)?[\\/#\\?]?$",
    "originalSource": "/en/accuracy"
  },
  {
    "regexp": "^\\/taqs(?:\\/(_next\\/data\\/[^/]{1,}))?\\/en\\/sources(\\.json|\\.rsc|\\.segments\\/.+\\.segment\\.rsc)?[\\/#\\?]?$",
    "originalSource": "/en/sources"
  },
  {
    "regexp": "^\\/taqs(?:\\/(_next\\/data\\/[^/]{1,}))?\\/en\\/de(\\.json|\\.rsc|\\.segments\\/.+\\.segment\\.rsc)?[\\/#\\?]?$",
    "originalSource": "/en/de"
  },
  {
    "regexp": "^\\/taqs(?:\\/(_next\\/data\\/[^/]{1,}))?\\/_vercel\\/insights(?:\\/((?:[^\\/#\\?]+?)(?:\\/(?:[^\\/#\\?]+?))*))?(\\.json|\\.rsc|\\.segments\\/.+\\.segment\\.rsc)?[\\/#\\?]?$",
    "originalSource": "/_vercel/insights/:path*"
  }
];self.__MIDDLEWARE_MATCHERS_CB && self.__MIDDLEWARE_MATCHERS_CB()