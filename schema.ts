
export function orgSchema() {
  return {
    "@context":"https://schema.org",
    "@type":"Organization",
    "name":"LexPro",
    "url":"https://example.com",
    "logo":"https://example.com/logo.png",
    "founder":"Paolo Balestrazzi"
  }
}

export function websiteSchema(){
  return {
    "@context":"https://schema.org",
    "@type":"WebSite",
    "name":"LexPro",
    "url":"https://example.com",
    "potentialAction":{
      "@type":"SearchAction",
      "target":"https://example.com/library?q={search_term_string}",
      "query-input":"required name=search_term_string"
    }
  }
}
