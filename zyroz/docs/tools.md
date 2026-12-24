# HelperUtils — Tool Catalog

> Source: the **Tool catalog** and **Release plan** tabs of the [HelperUtils Product Plan](https://claude.ai/artifact/AeUMQrhT5fo6ymoEmU5cBN). See also [idea.md](idea.md).

**1,000 tools** in **25 categories**, each split into **4 subcategories of 10 tools**.

- **Bold ★** = one of the 100 core tools, shipped in Phase 1 (M1–M4, weeks 6–12).
- **Milestone** = the release that ships the tool (40 milestones × 25 tools, weeks 6–65). Later milestones are a starting order and may change based on search demand.

## Categories

| # | Category | Subcategories | Tools | Core |
|---|---|---|---|---|
| 1 | [JSON](#1-json-40) | Format & validate · Explore & query · Compare & transform · Schema & mock | 40 | 2 |
| 2 | [Data formats & config](#2-data-formats--config-40) | YAML · XML · TOML, INI & properties · CSV & TSV | 40 | 5 |
| 3 | [Format converters](#3-format-converters-40) | JSON conversions · Documents & markup · Config formats · Numbers & units | 40 | 6 |
| 4 | [Code generation](#4-code-generation-40) | Types from JSON · More types from JSON · Types from schemas · Request snippets | 40 | 3 |
| 5 | [Code formatters](#5-code-formatters-40) | Web · Languages · Queries & data · Markup & config | 40 | 5 |
| 6 | [Encoding & decoding](#6-encoding--decoding-40) | Base encodings · Web encodings · Text & Unicode · Binary & serialization | 40 | 11 |
| 7 | [Hashing & checksums](#7-hashing--checksums-40) | Hashes · Checksums & check digits · Password hashing · MACs & fingerprints | 40 | 3 |
| 8 | [Cryptography & keys](#8-cryptography--keys-40) | Symmetric · Asymmetric · Certificates · Key formats & secrets | 40 | 4 |
| 9 | [Auth & tokens](#9-auth--tokens-40) | JWT · OAuth, OIDC & SAML · Sessions & API keys · MFA & passwords | 40 | 5 |
| 10 | [Text & strings](#10-text--strings-40) | Case & naming · Cleanup · Lines & lists · Analyze & misc | 40 | 8 |
| 11 | [Regex, diff & search](#11-regex-diff--search-40) | Regex · Validators · Diff & merge · Extract | 40 | 2 |
| 12 | [Generators](#12-generators-40) | IDs · Random data · Fake & mock data · Project files | 40 | 5 |
| 13 | [Date & time](#13-date--time-40) | Conversion · Calculation · Scheduling · Reference | 40 | 3 |
| 14 | [Web & HTTP](#14-web--http-40) | HTTP · URLs · Browser & client · Web standards & security | 40 | 9 |
| 15 | [SEO & social](#15-seo--social-40) | Meta & previews · Structured data · Sitemaps & crawling · Audits | 40 | 1 |
| 16 | [Frontend & CSS](#16-frontend--css-40) | Layout · Effects · Animation · CSS utilities | 40 | 7 |
| 17 | [Color & design](#17-color--design-40) | Color conversion · Palettes · Accessibility · Typography & assets | 40 | 4 |
| 18 | [Images & media](#18-images--media-40) | Image processing · Icons & graphics · Screenshots & mockups · Video & audio | 40 | 5 |
| 19 | [Network & DNS](#19-network--dns-40) | DNS · IP · Connectivity · Reference & email | 40 | 2 |
| 20 | [APIs & protocols](#20-apis--protocols-40) | REST & OpenAPI · GraphQL · Webhooks & events · RPC & protocols | 40 | 0 |
| 21 | [Databases](#21-databases-40) | SQL · Schema & ERD · NoSQL · Connections & ops | 40 | 0 |
| 22 | [DevOps & cloud](#22-devops--cloud-40) | Docker · Kubernetes · CI/CD & IaC · Cloud & servers | 40 | 4 |
| 23 | [Git, shell & environment](#23-git-shell--environment-40) | Git · Shell · Versions & packages · Environment | 40 | 2 |
| 24 | [Logs, debugging & testing](#24-logs-debugging--testing-40) | Logs · Debugging · Testing · Performance | 40 | 1 |
| 25 | [Docs, diagrams & math](#25-docs-diagrams--math-40) | Markdown · Diagrams · Code docs · Math | 40 | 3 |

## 1. JSON (40)

### Format & validate

| Tool | Milestone | Week |
|---|---|---|
| **JSON formatter** ★ | M1 | 6 |
| JSON validator | M5 | 14 |
| JSON minifier | M9 | 21 |
| JSON key sorter | M12 | 26 |
| JSON linter with error line | M16 | 32 |
| JSON5 parser | M20 | 39 |
| JSONC comment stripper | M24 | 44 |
| JSON Lines (NDJSON) viewer | M28 | 49 |
| JSON escape / unescape | M31 | 53 |
| JSON stringify / parse tester | M35 | 58 |

### Explore & query

| Tool | Milestone | Week |
|---|---|---|
| JSON tree viewer | M6 | 16 |
| **JSONPath tester** ★ | M3 | 10 |
| jq playground | M10 | 23 |
| JMESPath tester | M13 | 27 |
| JSON Pointer resolver | M17 | 34 |
| JSON key extractor | M21 | 40 |
| JSON flattener | M25 | 45 |
| JSON unflattener | M28 | 49 |
| JSON size analyzer | M32 | 54 |
| JSON graph visualizer | M36 | 60 |

### Compare & transform

| Tool | Milestone | Week |
|---|---|---|
| JSON diff | M7 | 17 |
| JSON merge | M11 | 24 |
| JSON Patch generator (RFC 6902) | M14 | 29 |
| JSON Patch applier | M18 | 36 |
| JSON Merge Patch | M22 | 41 |
| JSON null remover | M26 | 47 |
| JSON array deduplicator | M29 | 51 |
| JSON field renamer | M33 | 56 |
| JSON array chunker | M37 | 61 |
| JSON redactor (mask fields) | M39 | 64 |

### Schema & mock

| Tool | Milestone | Week |
|---|---|---|
| JSON Schema validator | M8 | 19 |
| JSON Schema generator | M12 | 26 |
| JSON Schema form preview | M15 | 30 |
| JSON Schema docs generator | M19 | 37 |
| JSON Schema draft converter | M23 | 43 |
| Mock JSON from schema | M27 | 48 |
| Random JSON generator | M30 | 52 |
| JSON fixture builder | M34 | 57 |
| JSON-LD validator | M38 | 62 |
| JSON payload size estimator | M40 | 65 |

## 2. Data formats & config (40)

### YAML

| Tool | Milestone | Week |
|---|---|---|
| **YAML validator** ★ | M2 | 8 |
| YAML formatter | M5 | 14 |
| YAML linter | M9 | 21 |
| YAML multi-document splitter | M13 | 27 |
| YAML anchor / alias expander | M17 | 34 |
| YAML key sorter | M21 | 40 |
| YAML diff | M25 | 45 |
| YAML flow-style converter | M30 | 52 |
| YAML comment stripper | M34 | 57 |
| YAML path query | M38 | 62 |

### XML

| Tool | Milestone | Week |
|---|---|---|
| **XML formatter** ★ | M2 | 8 |
| XML validator | M6 | 16 |
| XML minifier | M10 | 23 |
| XSD validator | M14 | 29 |
| XSLT tester | M18 | 36 |
| **XPath tester** ★ | M3 | 10 |
| XML tree viewer | M22 | 41 |
| XML diff | M27 | 48 |
| XML escape / unescape | M31 | 53 |
| XML namespace inspector | M35 | 58 |

### TOML, INI & properties

| Tool | Milestone | Week |
|---|---|---|
| **TOML validator** ★ | M4 | 12 |
| TOML formatter | M7 | 17 |
| INI viewer | M11 | 24 |
| Java .properties viewer | M15 | 30 |
| .env validator | M19 | 37 |
| .editorconfig generator | M23 | 43 |
| HCL formatter | M28 | 49 |
| Plist viewer | M32 | 54 |
| Protobuf text format viewer | M36 | 60 |
| Config secrets scanner | M39 | 64 |

### CSV & TSV

| Tool | Milestone | Week |
|---|---|---|
| **CSV viewer / editor** ★ | M4 | 12 |
| CSV validator | M8 | 19 |
| CSV column picker | M12 | 26 |
| CSV delimiter converter | M16 | 32 |
| CSV deduplicator | M20 | 39 |
| CSV merge / join | M24 | 44 |
| CSV splitter | M29 | 51 |
| CSV sort & filter | M33 | 56 |
| CSV stats summary | M37 | 61 |
| TSV ↔ CSV | M40 | 65 |

## 3. Format converters (40)

### JSON conversions

| Tool | Milestone | Week |
|---|---|---|
| **JSON ↔ YAML** ★ | M1 | 6 |
| **JSON ↔ XML** ★ | M2 | 8 |
| **JSON ↔ CSV** ★ | M3 | 10 |
| JSON ↔ TOML | M5 | 14 |
| JSON → Excel (XLSX) | M9 | 21 |
| JSON → Markdown table | M13 | 27 |
| JSON → HTML table | M18 | 36 |
| JSON → SQL INSERT | M22 | 41 |
| JSON → query string | M26 | 47 |
| JSON ↔ BSON | M30 | 52 |

### Documents & markup

| Tool | Milestone | Week |
|---|---|---|
| Markdown → HTML | M6 | 16 |
| HTML → Markdown | M10 | 23 |
| HTML → JSX | M15 | 30 |
| HTML → Pug | M19 | 37 |
| Markdown → PDF | M23 | 43 |
| reStructuredText → HTML | M27 | 48 |
| AsciiDoc → HTML | M31 | 53 |
| CSV → Markdown table | M35 | 58 |
| Excel → CSV | M38 | 62 |
| Excel → JSON | M40 | 65 |

### Config formats

| Tool | Milestone | Week |
|---|---|---|
| YAML ↔ TOML | M7 | 17 |
| XML ↔ YAML | M11 | 24 |
| INI ↔ JSON | M16 | 32 |
| **.env ↔ JSON** ★ | M3 | 10 |
| .env ↔ YAML | M20 | 39 |
| .properties ↔ YAML | M24 | 44 |
| Plist ↔ JSON | M28 | 49 |
| HCL ↔ JSON | M33 | 56 |
| CSV ↔ YAML | M36 | 60 |
| ASCII table → CSV | M39 | 64 |

### Numbers & units

| Tool | Milestone | Week |
|---|---|---|
| **Number base converter** ★ | M1 | 6 |
| Roman numeral converter | M8 | 19 |
| Number to words | M12 | 26 |
| Scientific notation converter | M17 | 34 |
| IEEE 754 float inspector | M21 | 40 |
| Two's complement calculator | M25 | 45 |
| **Byte / file-size converter** ★ | M4 | 12 |
| Data transfer rate converter | M29 | 51 |
| Percentage calculator | M34 | 57 |
| Big number calculator | M37 | 61 |

## 4. Code generation (40)

### Types from JSON

| Tool | Milestone | Week |
|---|---|---|
| **JSON → TypeScript** ★ | M1 | 6 |
| **JSON → Go struct** ★ | M3 | 10 |
| JSON → Rust (serde) | M5 | 14 |
| JSON → Python dataclass | M9 | 21 |
| JSON → Pydantic | M13 | 27 |
| JSON → Java POJO | M17 | 34 |
| JSON → Kotlin data class | M21 | 40 |
| JSON → C# class | M24 | 44 |
| JSON → Swift Codable | M28 | 49 |
| JSON → Dart class | M32 | 54 |

### More types from JSON

| Tool | Milestone | Week |
|---|---|---|
| JSON → Zod | M6 | 16 |
| JSON → GraphQL schema | M10 | 23 |
| JSON → Mongoose schema | M14 | 29 |
| JSON → Prisma model | M18 | 36 |
| JSON → Protobuf | M22 | 41 |
| JSON → Avro schema | M25 | 45 |
| JSON → PHP class | M29 | 51 |
| JSON → Scala case class | M33 | 56 |
| JSON → C++ struct | M36 | 60 |
| JSON → Ruby class | M39 | 64 |

### Types from schemas

| Tool | Milestone | Week |
|---|---|---|
| SQL DDL → TypeScript | M7 | 17 |
| SQL → Prisma schema | M11 | 24 |
| Prisma → SQL | M15 | 30 |
| GraphQL → TypeScript | M19 | 37 |
| OpenAPI → TypeScript | M22 | 41 |
| Protobuf → TypeScript | M26 | 47 |
| JSON Schema → TypeScript | M30 | 52 |
| JSON Schema → Zod | M34 | 57 |
| TypeScript → Zod | M37 | 61 |
| TypeScript → JSON Schema | M40 | 65 |

### Request snippets

| Tool | Milestone | Week |
|---|---|---|
| **cURL → fetch** ★ | M1 | 6 |
| cURL → axios | M8 | 19 |
| cURL → Python requests | M12 | 26 |
| cURL → Go | M16 | 32 |
| cURL → PHP | M20 | 39 |
| cURL → Node http | M23 | 43 |
| fetch → cURL | M27 | 48 |
| HAR → cURL | M31 | 53 |
| Postman collection → cURL | M35 | 58 |
| HTTP request → code (multi-language) | M38 | 62 |

## 5. Code formatters (40)

### Web

| Tool | Milestone | Week |
|---|---|---|
| **HTML beautifier / minifier** ★ | M2 | 8 |
| **CSS beautifier / minifier** ★ | M3 | 10 |
| **JavaScript beautifier / minifier** ★ | M3 | 10 |
| SCSS formatter | M5 | 14 |
| LESS formatter | M9 | 21 |
| TypeScript formatter | M13 | 27 |
| JSX / TSX formatter | M17 | 34 |
| Vue SFC formatter | M21 | 40 |
| Svelte formatter | M26 | 47 |
| Handlebars / Liquid formatter | M30 | 52 |

### Languages

| Tool | Milestone | Week |
|---|---|---|
| Python formatter | M6 | 16 |
| Go formatter | M10 | 23 |
| Rust formatter | M14 | 29 |
| Java formatter | M18 | 36 |
| C / C++ formatter | M22 | 41 |
| C# formatter | M27 | 48 |
| PHP formatter | M31 | 53 |
| Ruby formatter | M34 | 57 |
| Kotlin formatter | M37 | 61 |
| Swift formatter | M39 | 64 |

### Queries & data

| Tool | Milestone | Week |
|---|---|---|
| **SQL formatter (all dialects)** ★ | M1 | 6 |
| SQL minifier | M7 | 17 |
| **GraphQL formatter** ★ | M4 | 12 |
| GraphQL minifier | M11 | 24 |
| MongoDB query formatter | M15 | 30 |
| Cypher formatter | M19 | 37 |
| PromQL formatter | M24 | 44 |
| Elasticsearch DSL formatter | M28 | 49 |
| Lucene query formatter | M32 | 54 |
| Protobuf formatter | M35 | 58 |

### Markup & config

| Tool | Milestone | Week |
|---|---|---|
| Markdown formatter | M8 | 19 |
| Shell script formatter | M12 | 26 |
| Dockerfile formatter | M16 | 32 |
| Nginx config formatter | M20 | 39 |
| Lua formatter | M25 | 45 |
| Dart formatter | M29 | 51 |
| Perl formatter | M33 | 56 |
| R formatter | M36 | 60 |
| Elixir formatter | M38 | 62 |
| Tabs ↔ spaces converter | M40 | 65 |

## 6. Encoding & decoding (40)

### Base encodings

| Tool | Milestone | Week |
|---|---|---|
| **Base64 encode / decode** ★ | M1 | 6 |
| Base64URL | M5 | 14 |
| **Base32** ★ | M2 | 8 |
| Base58 | M10 | 23 |
| Base62 | M15 | 30 |
| Base85 / Ascii85 | M20 | 39 |
| Base36 | M25 | 45 |
| **Hex ↔ text** ★ | M2 | 8 |
| **Binary ↔ text** ★ | M2 | 8 |
| Octal ↔ text | M30 | 52 |

### Web encodings

| Tool | Milestone | Week |
|---|---|---|
| **URL encode / decode** ★ | M1 | 6 |
| **HTML entity encode / decode** ★ | M1 | 6 |
| **Punycode / IDN** ★ | M3 | 10 |
| Quoted-printable | M6 | 16 |
| MIME encoded-word decoder | M11 | 24 |
| Form-urlencoded parser | M16 | 32 |
| **JavaScript string escape** ★ | M3 | 10 |
| CSS escape | M21 | 40 |
| Data URI builder | M26 | 47 |
| **Image ↔ Base64** ★ | M4 | 12 |

### Text & Unicode

| Tool | Milestone | Week |
|---|---|---|
| **Unicode escape converter** ★ | M4 | 12 |
| **UTF-8 byte inspector** ★ | M4 | 12 |
| UTF-16 converter | M7 | 17 |
| Character encoding detector | M13 | 27 |
| Text encoding converter (Latin-1 ↔ UTF-8) | M18 | 36 |
| Zero-width character detector | M22 | 41 |
| Unicode normalizer (NFC / NFD) | M27 | 48 |
| Homoglyph detector | M31 | 53 |
| ROT13 / ROT47 | M34 | 57 |
| Morse code | M36 | 60 |

### Binary & serialization

| Tool | Milestone | Week |
|---|---|---|
| Raw Protobuf decoder | M9 | 21 |
| MessagePack ↔ JSON | M14 | 29 |
| CBOR ↔ JSON | M19 | 37 |
| BSON viewer | M24 | 44 |
| Avro decoder | M29 | 51 |
| Bencode decoder | M32 | 54 |
| ASN.1 DER decoder | M35 | 58 |
| UUencode | M38 | 62 |
| Gzip / deflate | M39 | 64 |
| Brotli compress / decompress | M40 | 65 |

## 7. Hashing & checksums (40)

### Hashes

| Tool | Milestone | Week |
|---|---|---|
| MD5 | M5 | 14 |
| SHA-1 | M9 | 21 |
| **SHA-256 / SHA-512 hash generator** ★ | M1 | 6 |
| SHA-3 | M13 | 27 |
| BLAKE2 | M17 | 34 |
| BLAKE3 | M21 | 40 |
| RIPEMD-160 | M24 | 44 |
| xxHash | M28 | 49 |
| MurmurHash | M32 | 54 |
| Hash benchmark (speed by algorithm) | M36 | 60 |

### Checksums & check digits

| Tool | Milestone | Week |
|---|---|---|
| CRC32 | M6 | 16 |
| CRC16 | M10 | 23 |
| Adler-32 | M14 | 29 |
| Luhn checker | M18 | 36 |
| File checksum calculator | M22 | 41 |
| Checksum verifier | M25 | 45 |
| ISBN validator | M29 | 51 |
| IBAN validator | M33 | 56 |
| EAN / UPC check digit | M37 | 61 |
| Git object hash | M40 | 65 |

### Password hashing

| Tool | Milestone | Week |
|---|---|---|
| **Bcrypt hash / verify** ★ | M2 | 8 |
| Argon2 hash / verify | M7 | 17 |
| scrypt | M11 | 24 |
| PBKDF2 | M15 | 30 |
| htpasswd generator | M19 | 37 |
| MySQL password hash | M22 | 41 |
| PostgreSQL SCRAM hash | M26 | 47 |
| Django password hash | M30 | 52 |
| Unix crypt (SHA-512) | M34 | 57 |
| Hash type identifier | M38 | 62 |

### MACs & fingerprints

| Tool | Milestone | Week |
|---|---|---|
| **HMAC generator** ★ | M4 | 12 |
| HMAC verifier | M8 | 19 |
| Webhook signature verifier (GitHub, Stripe) | M12 | 26 |
| SSH key fingerprint | M16 | 32 |
| Subresource Integrity (SRI) generator | M20 | 39 |
| Cache-busting hash | M23 | 43 |
| ETag generator | M27 | 48 |
| Perceptual image hash | M31 | 53 |
| File hash compare | M35 | 58 |
| Simhash calculator | M39 | 64 |

## 8. Cryptography & keys (40)

### Symmetric

| Tool | Milestone | Week |
|---|---|---|
| **AES encrypt / decrypt** ★ | M2 | 8 |
| ChaCha20-Poly1305 | M5 | 14 |
| Triple DES (legacy) | M9 | 21 |
| XOR cipher | M13 | 27 |
| Fernet encrypt / decrypt | M17 | 34 |
| AES key generator | M21 | 40 |
| IV / nonce generator | M25 | 45 |
| HKDF key derivation | M29 | 51 |
| Cipher mode visualizer (ECB / CBC / GCM) | M33 | 56 |
| Client-side encrypted note | M37 | 61 |

### Asymmetric

| Tool | Milestone | Week |
|---|---|---|
| **RSA key pair generator** ★ | M3 | 10 |
| RSA encrypt / decrypt | M6 | 16 |
| RSA sign / verify | M10 | 23 |
| ECDSA key generator | M14 | 29 |
| Ed25519 key generator | M18 | 36 |
| ECDH shared secret demo | M22 | 41 |
| SSH key pair generator | M26 | 47 |
| PGP key generator | M30 | 52 |
| PGP encrypt / decrypt | M34 | 57 |
| PGP sign / verify | M38 | 62 |

### Certificates

| Tool | Milestone | Week |
|---|---|---|
| **SSL certificate decoder** ★ | M3 | 10 |
| CSR generator | M7 | 17 |
| CSR decoder | M11 | 24 |
| Self-signed certificate generator | M15 | 30 |
| Certificate chain checker | M19 | 37 |
| PEM ↔ DER | M23 | 43 |
| PKCS#12 (PFX) inspector | M27 | 48 |
| Certificate / key match checker | M31 | 53 |
| Certificate expiry checker | M35 | 58 |
| CA bundle inspector | M39 | 64 |

### Key formats & secrets

| Tool | Milestone | Week |
|---|---|---|
| PEM ↔ JWK | M8 | 19 |
| JWKS viewer | M12 | 26 |
| PEM ↔ OpenSSH | M16 | 32 |
| Public key extractor | M20 | 39 |
| Key strength checker | M24 | 44 |
| Random bytes generator | M28 | 49 |
| Shamir secret splitter | M32 | 54 |
| Secret scanner (find keys in text) | M36 | 60 |
| **Password strength checker** ★ | M4 | 12 |
| Passphrase (diceware) generator | M40 | 65 |

## 9. Auth & tokens (40)

### JWT

| Tool | Milestone | Week |
|---|---|---|
| **JWT decoder** ★ | M1 | 6 |
| **JWT encoder / signer** ★ | M2 | 8 |
| JWT verifier | M5 | 14 |
| JWT expiry checker | M9 | 21 |
| JWT claims builder | M13 | 27 |
| JWE decrypter | M17 | 34 |
| JWS inspector | M21 | 40 |
| JWKS verifier | M26 | 47 |
| JWT algorithm checker | M30 | 52 |
| JWT compare | M34 | 57 |

### OAuth, OIDC & SAML

| Tool | Milestone | Week |
|---|---|---|
| PKCE generator | M6 | 16 |
| OAuth authorize URL builder | M10 | 23 |
| OIDC discovery viewer | M14 | 29 |
| ID token validator | M18 | 36 |
| OAuth scope reference | M22 | 41 |
| Token introspection formatter | M27 | 48 |
| OAuth flow visualizer | M31 | 53 |
| SAML response decoder | M35 | 58 |
| SAML metadata viewer | M38 | 62 |
| SAML assertion builder | M40 | 65 |

### Sessions & API keys

| Tool | Milestone | Week |
|---|---|---|
| **API key / random token generator** ★ | M3 | 10 |
| Basic auth header generator | M7 | 17 |
| Bearer header builder | M11 | 24 |
| Cookie parser | M15 | 30 |
| Set-Cookie builder | M19 | 37 |
| Session ID generator | M24 | 44 |
| Signed URL generator (S3-style) | M28 | 49 |
| AWS SigV4 request signer | M32 | 54 |
| Webhook secret generator | M36 | 60 |
| Token entropy checker | M39 | 64 |

### MFA & passwords

| Tool | Milestone | Week |
|---|---|---|
| **TOTP / 2FA code generator** ★ | M4 | 12 |
| HOTP generator | M8 | 19 |
| otpauth QR builder | M12 | 26 |
| Backup codes generator | M16 | 32 |
| **Password generator** ★ | M1 | 6 |
| Pronounceable password generator | M20 | 39 |
| PIN generator | M25 | 45 |
| Password policy tester | M29 | 51 |
| Breached-password checker (k-anonymity) | M33 | 56 |
| Password entropy calculator | M37 | 61 |

## 10. Text & strings (40)

### Case & naming

| Tool | Milestone | Week |
|---|---|---|
| **Case converter** ★ | M1 | 6 |
| camelCase | M5 | 14 |
| snake_case | M9 | 21 |
| kebab-case | M14 | 29 |
| PascalCase | M19 | 37 |
| CONSTANT_CASE | M23 | 43 |
| Title Case | M28 | 49 |
| Sentence case | M32 | 54 |
| **Slug generator** ★ | M2 | 8 |
| Variable name generator | M37 | 61 |

### Cleanup

| Tool | Milestone | Week |
|---|---|---|
| **Whitespace cleaner** ★ | M2 | 8 |
| Line-break remover | M6 | 16 |
| Extra-space remover | M11 | 24 |
| **Remove duplicate lines** ★ | M3 | 10 |
| Empty-line remover | M15 | 30 |
| HTML tag stripper | M20 | 39 |
| Accent / diacritic remover | M24 | 44 |
| Emoji remover | M29 | 51 |
| Smart quotes → straight quotes | M33 | 56 |
| Non-ASCII remover | M38 | 62 |

### Lines & lists

| Tool | Milestone | Week |
|---|---|---|
| **Sort lines** ★ | M4 | 12 |
| Reverse lines | M7 | 17 |
| Shuffle lines | M12 | 26 |
| Number lines | M16 | 32 |
| Add prefix / suffix to lines | M21 | 40 |
| Join lines with delimiter | M25 | 45 |
| Split text by delimiter | M30 | 52 |
| Unique / common lines finder | M34 | 57 |
| List comparer | M39 | 64 |
| Text wrapper (N columns) | M40 | 65 |

### Analyze & misc

| Tool | Milestone | Week |
|---|---|---|
| **Word / character counter** ★ | M1 | 6 |
| Byte length counter | M8 | 19 |
| Word frequency counter | M13 | 27 |
| Reading time estimator | M17 | 34 |
| Readability score | M22 | 41 |
| String reverser | M26 | 47 |
| Text repeater | M31 | 53 |
| **Find & replace** ★ | M4 | 12 |
| **Lorem ipsum generator** ★ | M1 | 6 |
| ASCII art (FIGlet) | M36 | 60 |

## 11. Regex, diff & search (40)

### Regex

| Tool | Milestone | Week |
|---|---|---|
| **Regex tester** ★ | M1 | 6 |
| Regex explainer | M5 | 14 |
| Regex generator from examples | M9 | 21 |
| Regex replace tester | M13 | 27 |
| Regex cheat sheet | M16 | 32 |
| Common regex library | M20 | 39 |
| Regex flavor converter (JS ↔ PCRE ↔ Python) | M24 | 44 |
| Regex railroad visualizer | M28 | 49 |
| Regex escaper | M31 | 53 |
| ReDoS checker | M35 | 58 |

### Validators

| Tool | Milestone | Week |
|---|---|---|
| Email validator | M6 | 16 |
| URL validator | M10 | 23 |
| Phone number validator / formatter | M14 | 29 |
| IPv4 / IPv6 validator | M17 | 34 |
| Postal code validator | M21 | 40 |
| Date format validator | M25 | 45 |
| UUID validator | M29 | 51 |
| Semver validator | M32 | 54 |
| Hex color validator | M36 | 60 |
| MAC address validator | M39 | 64 |

### Diff & merge

| Tool | Milestone | Week |
|---|---|---|
| **Text diff checker** ★ | M1 | 6 |
| Code diff (syntax-aware) | M7 | 17 |
| Side-by-side file diff | M11 | 24 |
| Word-level diff | M14 | 29 |
| Character diff | M18 | 36 |
| Unified diff viewer | M22 | 41 |
| Patch applier | M26 | 47 |
| Three-way merge | M30 | 52 |
| Zip archive diff | M33 | 56 |
| Image diff | M37 | 61 |

### Extract

| Tool | Milestone | Week |
|---|---|---|
| Email extractor | M8 | 19 |
| URL extractor | M12 | 26 |
| IP extractor | M15 | 30 |
| Number extractor | M19 | 37 |
| Phone number extractor | M23 | 43 |
| JSON-in-text extractor | M27 | 48 |
| Text-between-delimiters extractor | M30 | 52 |
| Line filter (grep) | M34 | 57 |
| Column extractor (awk-style) | M38 | 62 |
| Fuzzy matcher (Levenshtein distance) | M40 | 65 |

## 12. Generators (40)

### IDs

| Tool | Milestone | Week |
|---|---|---|
| **UUID v4 generator** ★ | M1 | 6 |
| UUID v7 | M5 | 14 |
| UUID v1 | M9 | 21 |
| ULID | M13 | 27 |
| NanoID | M17 | 34 |
| CUID2 | M21 | 40 |
| KSUID | M26 | 47 |
| Snowflake ID generator | M30 | 52 |
| Snowflake ID decoder | M34 | 57 |
| UUID decoder (version, time) | M38 | 62 |

### Random data

| Tool | Milestone | Week |
|---|---|---|
| Random string | M6 | 16 |
| Random number | M10 | 23 |
| Random hex color | M14 | 29 |
| Random IP | M18 | 36 |
| Random MAC address | M22 | 41 |
| Random date | M27 | 48 |
| Coin flip / dice | M31 | 53 |
| Random list picker | M35 | 58 |
| Random port | M39 | 64 |
| **QR code generator & reader** ★ | M1 | 6 |

### Fake & mock data

| Tool | Milestone | Week |
|---|---|---|
| Fake name & address | M7 | 17 |
| Fake email | M11 | 24 |
| **Fake user profiles (JSON)** ★ | M2 | 8 |
| Fake company data | M15 | 30 |
| Test credit card numbers | M19 | 37 |
| Test IBANs | M24 | 44 |
| Mock API response | M28 | 49 |
| CSV test data generator | M32 | 54 |
| SQL seed data generator | M36 | 60 |
| Placeholder avatar generator | M40 | 65 |

### Project files

| Tool | Milestone | Week |
|---|---|---|
| **.gitignore generator** ★ | M3 | 10 |
| **LICENSE generator** ★ | M4 | 12 |
| README template | M8 | 19 |
| CODEOWNERS generator | M12 | 26 |
| CONTRIBUTING.md generator | M16 | 32 |
| Changelog generator | M20 | 39 |
| Conventional commit builder | M25 | 45 |
| package.json generator | M29 | 51 |
| tsconfig generator | M33 | 56 |
| ESLint & Prettier config generator | M37 | 61 |

## 13. Date & time (40)

### Conversion

| Tool | Milestone | Week |
|---|---|---|
| **Unix timestamp converter** ★ | M1 | 6 |
| ISO 8601 parser | M5 | 14 |
| Epoch ms / µs converter | M9 | 21 |
| Date format converter (strftime, date-fns) | M13 | 27 |
| **Time zone converter** ★ | M3 | 10 |
| UTC offset table | M17 | 34 |
| Excel serial date converter | M21 | 40 |
| Julian day converter | M24 | 44 |
| Windows FILETIME converter | M28 | 49 |
| LDAP timestamp converter | M32 | 54 |

### Calculation

| Tool | Milestone | Week |
|---|---|---|
| Date difference | M6 | 16 |
| Add / subtract time | M10 | 23 |
| Business days calculator | M14 | 29 |
| ISO week number | M18 | 36 |
| Day of week finder | M22 | 41 |
| Age calculator | M25 | 45 |
| Countdown to date | M29 | 51 |
| Duration formatter (ms → human) | M33 | 56 |
| Duration parser ("2h 30m" → seconds) | M36 | 60 |
| Leap year checker | M39 | 64 |

### Scheduling

| Tool | Milestone | Week |
|---|---|---|
| **Cron expression builder** ★ | M1 | 6 |
| Cron explainer | M7 | 17 |
| Cron next-run preview | M11 | 24 |
| Quartz cron converter | M15 | 30 |
| systemd timer ↔ cron | M19 | 37 |
| Kubernetes CronJob builder | M23 | 43 |
| GitHub Actions schedule builder | M26 | 47 |
| RRULE (iCal recurrence) builder | M30 | 52 |
| .ics file generator | M34 | 57 |
| Meeting planner across time zones | M37 | 61 |

### Reference

| Tool | Milestone | Week |
|---|---|---|
| Time zone lookup | M8 | 19 |
| World clock | M12 | 26 |
| Current Unix time | M16 | 32 |
| DST change dates | M20 | 39 |
| strftime cheat sheet | M23 | 43 |
| Date format tester | M27 | 48 |
| Relative time formatter | M31 | 53 |
| Calendar generator | M35 | 58 |
| ISO week calendar | M38 | 62 |
| NTP time offset checker | M40 | 65 |

## 14. Web & HTTP (40)

### HTTP

| Tool | Milestone | Week |
|---|---|---|
| **API request tester** ★ | M2 | 8 |
| **HTTP status code reference** ★ | M1 | 6 |
| HTTP header reference | M5 | 14 |
| **HTTP headers inspector** ★ | M2 | 8 |
| Request header parser | M10 | 23 |
| Cache header analyzer | M14 | 29 |
| HTTP method reference | M19 | 37 |
| HTTP/2 & HTTP/3 checker | M24 | 44 |
| Redirect chain checker | M28 | 49 |
| Response time checker | M33 | 56 |

### URLs

| Tool | Milestone | Week |
|---|---|---|
| **URL parser** ★ | M2 | 8 |
| URL builder | M6 | 16 |
| **Query string builder (↔ JSON)** ★ | M3 | 10 |
| URL normalizer | M11 | 24 |
| UTM link builder | M16 | 32 |
| Deep link builder | M20 | 39 |
| Relative URL resolver | M25 | 45 |
| URL compare | M29 | 51 |
| Bulk URL encoder | M34 | 57 |
| Link extractor from HTML | M38 | 62 |

### Browser & client

| Tool | Milestone | Week |
|---|---|---|
| **User-agent parser** ★ | M3 | 10 |
| User-agent generator | M7 | 17 |
| Browser info | M12 | 26 |
| Viewport size | M17 | 34 |
| Feature detection | M21 | 40 |
| Client hints viewer | M26 | 47 |
| **Keyboard keycode finder** ★ | M4 | 12 |
| Pointer / touch event tester | M31 | 53 |
| Clipboard inspector | M35 | 58 |
| Device pixel ratio checker | M39 | 64 |

### Web standards & security

| Tool | Milestone | Week |
|---|---|---|
| **MIME type lookup** ★ | M4 | 12 |
| File extension → MIME | M9 | 21 |
| CORS header builder | M13 | 27 |
| CORS tester | M18 | 36 |
| **CSP header builder** ★ | M4 | 12 |
| CSP evaluator | M23 | 43 |
| Security headers checker | M27 | 48 |
| robots.txt generator | M32 | 54 |
| robots.txt tester | M36 | 60 |
| security.txt generator | M40 | 65 |

## 15. SEO & social (40)

### Meta & previews

| Tool | Milestone | Week |
|---|---|---|
| Meta tag generator | M5 | 14 |
| **Open Graph generator & preview** ★ | M3 | 10 |
| Open Graph previewer for a URL | M9 | 21 |
| X card preview | M12 | 26 |
| LinkedIn post preview | M16 | 32 |
| Slack / Discord unfurl preview | M20 | 39 |
| Canonical tag checker | M23 | 43 |
| hreflang generator | M27 | 48 |
| URL meta analyzer | M31 | 53 |
| Google result snippet preview | M34 | 57 |

### Structured data

| Tool | Milestone | Week |
|---|---|---|
| JSON-LD generator | M6 | 16 |
| Schema.org validator | M10 | 23 |
| FAQ schema | M13 | 27 |
| HowTo schema | M17 | 34 |
| Product schema | M21 | 40 |
| Article schema | M24 | 44 |
| Breadcrumb schema | M28 | 49 |
| Organization schema | M32 | 54 |
| Event schema | M35 | 58 |
| Local business schema | M38 | 62 |

### Sitemaps & crawling

| Tool | Milestone | Week |
|---|---|---|
| XML sitemap generator | M7 | 17 |
| Sitemap validator | M10 | 23 |
| Sitemap index builder | M14 | 29 |
| RSS feed generator | M18 | 36 |
| RSS / Atom validator | M22 | 41 |
| Broken link checker | M25 | 45 |
| Redirect map generator (nginx, .htaccess) | M29 | 51 |
| .htaccess generator | M33 | 56 |
| IndexNow key generator | M36 | 60 |
| Heading structure checker | M39 | 64 |

### Audits

| Tool | Milestone | Week |
|---|---|---|
| Page speed checker (Lighthouse) | M8 | 19 |
| Core Web Vitals checker | M11 | 24 |
| Image alt-text checker | M15 | 30 |
| Mobile preview | M19 | 37 |
| Keyword density checker | M23 | 43 |
| Word count for a URL | M26 | 47 |
| Internal link analyzer | M30 | 52 |
| Page weight calculator | M34 | 57 |
| Render-blocking resource finder | M37 | 61 |
| Structured data extractor | M40 | 65 |

## 16. Frontend & CSS (40)

### Layout

| Tool | Milestone | Week |
|---|---|---|
| **Flexbox playground** ★ | M2 | 8 |
| **CSS Grid generator** ★ | M2 | 8 |
| Grid template areas builder | M5 | 14 |
| Responsive breakpoint tester | M9 | 21 |
| Container query playground | M14 | 29 |
| Aspect-ratio calculator | M18 | 36 |
| CSS position playground | M23 | 43 |
| Media query builder | M27 | 48 |
| Spacing scale generator | M31 | 53 |
| **Fluid type clamp() calculator** ★ | M2 | 8 |

### Effects

| Tool | Milestone | Week |
|---|---|---|
| **CSS gradient generator** ★ | M3 | 10 |
| **Box-shadow generator** ★ | M4 | 12 |
| Text-shadow generator | M6 | 16 |
| **Border-radius generator** ★ | M4 | 12 |
| Glassmorphism generator | M10 | 23 |
| Neumorphism generator | M15 | 30 |
| CSS filter playground | M19 | 37 |
| Clip-path maker | M24 | 44 |
| CSS mask generator | M28 | 49 |
| Blob shape generator | M32 | 54 |

### Animation

| Tool | Milestone | Week |
|---|---|---|
| Cubic-bezier easing editor | M7 | 17 |
| Keyframe animation builder | M12 | 26 |
| CSS transition playground | M16 | 32 |
| Loader / spinner generator | M20 | 39 |
| CSS transform playground | M25 | 45 |
| Scroll-driven animation playground | M29 | 51 |
| Spring animation calculator | M33 | 56 |
| SVG path animator | M36 | 60 |
| Lottie previewer | M38 | 62 |
| Hover effect generator | M40 | 65 |

### CSS utilities

| Tool | Milestone | Week |
|---|---|---|
| **px ↔ rem ↔ em converter** ★ | M4 | 12 |
| CSS specificity calculator | M8 | 19 |
| CSS unit converter (vw, vh, %) | M13 | 27 |
| CSS → Tailwind | M17 | 34 |
| Tailwind → CSS | M21 | 40 |
| Tailwind class sorter | M26 | 47 |
| CSS autoprefixer | M30 | 52 |
| CSS variable extractor | M35 | 58 |
| Unused CSS finder | M37 | 61 |
| CSS → JS object (CSS-in-JS) | M39 | 64 |

## 17. Color & design (40)

### Color conversion

| Tool | Milestone | Week |
|---|---|---|
| **Color converter (HEX / RGB / HSL / OKLCH)** ★ | M1 | 6 |
| RGB ↔ HSL | M5 | 14 |
| OKLCH / LCH converter | M9 | 21 |
| CMYK converter | M13 | 27 |
| **Color picker** ★ | M2 | 8 |
| Eyedropper from image | M17 | 34 |
| Color name finder | M21 | 40 |
| Color mixer | M25 | 45 |
| Hex alpha calculator | M29 | 51 |
| Nearest Tailwind color finder | M33 | 56 |

### Palettes

| Tool | Milestone | Week |
|---|---|---|
| Palette generator | M6 | 16 |
| Palette from image | M10 | 23 |
| Tints & shades generator | M14 | 29 |
| Tailwind palette generator | M18 | 36 |
| Material palette generator | M22 | 41 |
| Color harmony generator (complementary, triadic) | M26 | 47 |
| Gradient palette | M30 | 52 |
| Dark mode palette generator | M34 | 57 |
| Palette exporter (CSS vars, JSON) | M37 | 61 |
| Perceptual color scale generator | M40 | 65 |

### Accessibility

| Tool | Milestone | Week |
|---|---|---|
| **WCAG contrast checker** ★ | M3 | 10 |
| APCA contrast checker | M7 | 17 |
| Color blindness simulator | M11 | 24 |
| Accessible color suggester | M15 | 30 |
| Focus style generator | M19 | 37 |
| Touch target size checker | M23 | 43 |
| ARIA role reference | M27 | 48 |
| Reduced-motion tester | M31 | 53 |
| WCAG 2.2 checklist | M35 | 58 |
| Screen reader text preview | M38 | 62 |

### Typography & assets

| Tool | Milestone | Week |
|---|---|---|
| Font pairing tool | M8 | 19 |
| Type scale generator | M12 | 26 |
| Google Fonts previewer | M16 | 32 |
| Font file inspector (glyphs) | M20 | 39 |
| Web font converter (TTF → WOFF2) | M24 | 44 |
| Line-height calculator | M28 | 49 |
| Open-source icon search | M32 | 54 |
| SVG → JSX | M36 | 60 |
| **SVG optimizer** ★ | M4 | 12 |
| Design token converter (JSON → CSS / SCSS) | M39 | 64 |

## 18. Images & media (40)

### Image processing

| Tool | Milestone | Week |
|---|---|---|
| **Image compressor** ★ | M2 | 8 |
| **Image resizer** ★ | M2 | 8 |
| Image format converter (PNG / JPG / WebP / AVIF) | M5 | 14 |
| Image cropper | M9 | 21 |
| Image rotate / flip | M13 | 27 |
| Bulk image resizer | M17 | 34 |
| On-device background remover | M22 | 41 |
| EXIF viewer | M26 | 47 |
| EXIF remover | M30 | 52 |
| Image watermarker | M34 | 57 |

### Icons & graphics

| Tool | Milestone | Week |
|---|---|---|
| **Favicon generator** ★ | M3 | 10 |
| App icon generator (iOS, Android) | M6 | 16 |
| PWA manifest icon generator | M10 | 23 |
| SVG → PNG | M14 | 29 |
| PNG → SVG (trace) | M18 | 36 |
| SVG viewer / editor | M23 | 43 |
| **Placeholder image generator** ★ | M4 | 12 |
| Sprite sheet generator | M27 | 48 |
| ICO converter | M31 | 53 |
| Open Graph image generator | M35 | 58 |

### Screenshots & mockups

| Tool | Milestone | Week |
|---|---|---|
| **Code → image** ★ | M4 | 12 |
| Screenshot beautifier | M7 | 17 |
| Device mockup generator | M11 | 24 |
| Browser frame mockup | M15 | 30 |
| Terminal screenshot generator | M20 | 39 |
| Diagram → PNG export | M24 | 44 |
| GIF maker from images | M28 | 49 |
| Browser screen recorder | M32 | 54 |
| Image annotator | M36 | 60 |
| Before / after slider | M38 | 62 |

### Video & audio

| Tool | Milestone | Week |
|---|---|---|
| Video → GIF | M8 | 19 |
| Video compressor | M12 | 26 |
| Video trimmer | M16 | 32 |
| Video format converter | M21 | 40 |
| Audio extractor | M25 | 45 |
| Audio converter | M29 | 51 |
| Audio waveform viewer | M33 | 56 |
| Video thumbnail extractor | M37 | 61 |
| Subtitle converter (SRT ↔ VTT) | M39 | 64 |
| Media file info (codecs) | M40 | 65 |

## 19. Network & DNS (40)

### DNS

| Tool | Milestone | Week |
|---|---|---|
| **DNS lookup (all records)** ★ | M3 | 10 |
| Reverse DNS | M5 | 14 |
| MX lookup | M9 | 21 |
| TXT / SPF lookup | M13 | 27 |
| DKIM checker | M16 | 32 |
| DMARC checker | M20 | 39 |
| DNS propagation checker | M24 | 44 |
| CAA record checker | M28 | 49 |
| DNSSEC validator | M32 | 54 |
| DNS-over-HTTPS query tool | M35 | 58 |

### IP

| Tool | Milestone | Week |
|---|---|---|
| What's my IP | M6 | 16 |
| IP geolocation | M10 | 23 |
| **IP / CIDR subnet calculator** ★ | M1 | 6 |
| IPv6 subnet calculator | M14 | 29 |
| IP range → CIDR | M17 | 34 |
| CIDR → IP list | M21 | 40 |
| IPv4 ↔ IPv6 mapping | M25 | 45 |
| IP ↔ integer | M29 | 51 |
| ASN lookup | M32 | 54 |
| WHOIS / RDAP lookup | M36 | 60 |

### Connectivity

| Tool | Milestone | Week |
|---|---|---|
| Ping | M7 | 17 |
| Traceroute | M11 | 24 |
| Port checker | M15 | 30 |
| TLS handshake checker | M18 | 36 |
| SSL / TLS configuration checker | M22 | 41 |
| WebSocket tester | M26 | 47 |
| Server-Sent Events tester | M30 | 52 |
| gRPC request tester | M33 | 56 |
| MQTT client | M37 | 61 |
| Multi-region latency test | M39 | 64 |

### Reference & email

| Tool | Milestone | Week |
|---|---|---|
| Port number reference | M8 | 19 |
| MAC vendor lookup | M12 | 26 |
| Bandwidth calculator | M15 | 30 |
| Download time calculator | M19 | 37 |
| Netmask reference | M23 | 43 |
| Email header analyzer | M27 | 48 |
| SPF record builder | M31 | 53 |
| DMARC record builder | M34 | 57 |
| Email deliverability checker | M38 | 62 |
| Wi-Fi QR code generator | M40 | 65 |

## 20. APIs & protocols (40)

### REST & OpenAPI

| Tool | Milestone | Week |
|---|---|---|
| OpenAPI / Swagger viewer | M5 | 14 |
| OpenAPI validator | M8 | 19 |
| OpenAPI → Postman | M12 | 26 |
| Postman → OpenAPI | M16 | 32 |
| OpenAPI diff (breaking changes) | M19 | 37 |
| OpenAPI mock server | M23 | 43 |
| API docs from JSON | M26 | 47 |
| HAR file viewer | M30 | 52 |
| Link header (pagination) parser | M34 | 57 |
| Rate-limit header inspector | M37 | 61 |

### GraphQL

| Tool | Milestone | Week |
|---|---|---|
| GraphQL playground | M6 | 16 |
| GraphQL schema viewer | M9 | 21 |
| Introspection → SDL | M13 | 27 |
| GraphQL query builder | M17 | 34 |
| GraphQL → cURL | M20 | 39 |
| GraphQL variables validator | M24 | 44 |
| GraphQL schema diff | M27 | 48 |
| GraphQL fragment extractor | M31 | 53 |
| Query complexity calculator | M35 | 58 |
| GraphQL mock server | M38 | 62 |

### Webhooks & events

| Tool | Milestone | Week |
|---|---|---|
| Webhook receiver (inspect requests) | M7 | 17 |
| Webhook replay | M10 | 23 |
| Webhook payload samples (Stripe, GitHub) | M14 | 29 |
| CloudEvents validator | M18 | 36 |
| AsyncAPI viewer | M21 | 40 |
| Signed webhook builder | M25 | 45 |
| Webhook retry simulator | M28 | 49 |
| Kafka message decoder | M32 | 54 |
| Pub/Sub message builder | M36 | 60 |
| SQS message formatter | M39 | 64 |

### RPC & protocols

| Tool | Milestone | Week |
|---|---|---|
| Protobuf ↔ JSON | M8 | 19 |
| gRPC reflection explorer | M11 | 24 |
| Thrift IDL viewer | M15 | 30 |
| JSON-RPC tester | M18 | 36 |
| SOAP tester | M22 | 41 |
| WSDL viewer | M26 | 47 |
| Avro schema validator | M29 | 51 |
| OData query builder | M33 | 56 |
| HTTP/2 frame decoder | M37 | 61 |
| Token bucket rate-limit simulator | M40 | 65 |

## 21. Databases (40)

### SQL

| Tool | Milestone | Week |
|---|---|---|
| SQL playground (SQLite in browser) | M5 | 14 |
| SQL query builder | M8 | 19 |
| EXPLAIN plan visualizer | M12 | 26 |
| SQL dialect converter | M16 | 32 |
| SQL → MongoDB query | M19 | 37 |
| SQL syntax validator | M23 | 43 |
| CSV → SQL INSERT | M27 | 48 |
| SQL data anonymizer | M30 | 52 |
| SQL keyword reference | M34 | 57 |
| SQL window function playground | M37 | 61 |

### Schema & ERD

| Tool | Milestone | Week |
|---|---|---|
| DDL → ERD diagram | M6 | 16 |
| ERD designer | M9 | 21 |
| Schema diff | M13 | 27 |
| Migration generator from diff | M17 | 34 |
| Prisma schema visualizer | M20 | 39 |
| Index advisor | M24 | 44 |
| Normalization checker | M27 | 48 |
| Data type mapper (MySQL ↔ Postgres) | M31 | 53 |
| Naming convention linter | M35 | 58 |
| DBML ↔ SQL | M38 | 62 |

### NoSQL

| Tool | Milestone | Week |
|---|---|---|
| MongoDB query builder | M7 | 17 |
| MongoDB aggregation builder | M10 | 23 |
| MongoDB ObjectId decoder | M14 | 29 |
| Redis command builder | M18 | 36 |
| Redis key pattern tester | M21 | 40 |
| DynamoDB JSON ↔ JSON | M25 | 45 |
| Elasticsearch query builder | M28 | 49 |
| Cassandra CQL formatter | M32 | 54 |
| Neo4j Cypher playground | M36 | 60 |
| PostgREST URL builder | M39 | 64 |

### Connections & ops

| Tool | Milestone | Week |
|---|---|---|
| Connection string builder | M8 | 19 |
| Connection string parser | M11 | 24 |
| Postgres config tuner | M15 | 30 |
| MySQL config calculator | M19 | 37 |
| Database size estimator | M22 | 41 |
| Query result → Markdown | M26 | 47 |
| JSONB path tester | M29 | 51 |
| Database URL redactor | M33 | 56 |
| Retention period calculator | M37 | 61 |
| Primary key strategy comparer | M40 | 65 |

## 22. DevOps & cloud (40)

### Docker

| Tool | Milestone | Week |
|---|---|---|
| **docker run → docker-compose** ★ | M2 | 8 |
| docker-compose → docker run | M5 | 14 |
| Dockerfile linter | M9 | 21 |
| Dockerfile generator | M13 | 27 |
| Compose file validator | M17 | 34 |
| Image tag lister | M21 | 40 |
| .dockerignore generator | M25 | 45 |
| Docker command builder | M29 | 51 |
| Multi-stage build templates | M33 | 56 |
| Container resource limit calculator | M37 | 61 |

### Kubernetes

| Tool | Milestone | Week |
|---|---|---|
| **Kubernetes YAML validator** ★ | M3 | 10 |
| Manifest generator | M6 | 16 |
| Helm values viewer | M10 | 23 |
| Helm template renderer | M14 | 29 |
| Kustomize preview | M18 | 36 |
| CPU / memory unit converter | M22 | 41 |
| RBAC builder | M26 | 47 |
| Ingress generator | M30 | 52 |
| Network policy visualizer | M34 | 57 |
| kubectl command builder | M38 | 62 |

### CI/CD & IaC

| Tool | Milestone | Week |
|---|---|---|
| GitHub Actions workflow builder | M7 | 17 |
| GitHub Actions validator | M11 | 24 |
| GitLab CI linter | M15 | 30 |
| CircleCI config validator | M19 | 37 |
| Terraform plan viewer | M23 | 43 |
| Terraform variable generator | M27 | 48 |
| Ansible playbook validator | M31 | 53 |
| CloudFormation validator | M35 | 58 |
| serverless.yml builder | M39 | 64 |
| Status badge generator | M40 | 65 |

### Cloud & servers

| Tool | Milestone | Week |
|---|---|---|
| AWS IAM policy generator | M8 | 19 |
| IAM policy explainer | M12 | 26 |
| S3 bucket policy generator | M16 | 32 |
| AWS ARN parser | M20 | 39 |
| Cloud cost comparison calculator | M24 | 44 |
| **Nginx config generator** ★ | M3 | 10 |
| Caddyfile generator | M28 | 49 |
| systemd unit generator | M32 | 54 |
| **chmod calculator** ★ | M4 | 12 |
| umask calculator | M36 | 60 |

## 23. Git, shell & environment (40)

### Git

| Tool | Milestone | Week |
|---|---|---|
| **Git command helper** ★ | M2 | 8 |
| Git cheat sheet | M5 | 14 |
| Commit message linter | M9 | 21 |
| Branch name generator | M13 | 27 |
| .gitattributes generator | M17 | 34 |
| Git URL converter (SSH ↔ HTTPS) | M20 | 39 |
| Git log format builder | M24 | 44 |
| Merge conflict resolver | M28 | 49 |
| Version bumper | M32 | 54 |
| Git hooks generator | M35 | 58 |

### Shell

| Tool | Milestone | Week |
|---|---|---|
| Shell command explainer | M6 | 16 |
| Shell script linter | M10 | 23 |
| find command builder | M14 | 29 |
| grep / sed / awk builder | M17 | 34 |
| tar / zip command builder | M21 | 40 |
| rsync command builder | M25 | 45 |
| SSH config generator | M29 | 51 |
| curl command builder | M33 | 56 |
| ffmpeg command builder | M36 | 60 |
| xargs / parallel builder | M39 | 64 |

### Versions & packages

| Tool | Milestone | Week |
|---|---|---|
| **Semver range checker** ★ | M4 | 12 |
| Semver comparator | M7 | 17 |
| Package size checker | M11 | 24 |
| Outdated dependency checker | M15 | 30 |
| Version constraint translator (npm ↔ pip ↔ cargo) | M18 | 36 |
| requirements.txt parser | M22 | 41 |
| License compatibility checker | M26 | 47 |
| Lockfile diff viewer | M30 | 52 |
| Changelog parser | M33 | 56 |
| Runtime end-of-life checker | M37 | 61 |

### Environment

| Tool | Milestone | Week |
|---|---|---|
| Environment variable diff | M8 | 19 |
| PATH explainer | M12 | 26 |
| Keyboard shortcut reference | M16 | 32 |
| VS Code settings generator | M19 | 37 |
| ANSI color code generator | M23 | 43 |
| ANSI escape stripper | M27 | 48 |
| Line ending converter (CRLF ↔ LF) | M31 | 53 |
| BOM remover | M34 | 57 |
| Path converter (Windows ↔ POSIX) | M38 | 62 |
| Makefile generator | M40 | 65 |

## 24. Logs, debugging & testing (40)

### Logs

| Tool | Milestone | Week |
|---|---|---|
| **JSON log prettifier** ★ | M3 | 10 |
| Log level filter | M5 | 14 |
| Log timestamp normalizer | M9 | 21 |
| Apache / Nginx log parser | M12 | 26 |
| Syslog parser | M16 | 32 |
| Grok pattern tester | M20 | 39 |
| Log anonymizer (mask PII, IPs) | M23 | 43 |
| Log → CSV | M27 | 48 |
| Multi-line log joiner | M31 | 53 |
| Stack trace grouper | M35 | 58 |

### Debugging

| Tool | Milestone | Week |
|---|---|---|
| Stack trace formatter | M6 | 16 |
| Source map decoder | M10 | 23 |
| Exit code reference | M13 | 27 |
| Python traceback formatter | M17 | 34 |
| Java stack trace analyzer | M21 | 40 |
| Unix signal reference | M24 | 44 |
| Memory size calculator | M28 | 49 |
| Big-O cheat sheet | M32 | 54 |
| Mojibake (garbled text) fixer | M35 | 58 |
| Hex dump viewer | M38 | 62 |

### Testing

| Tool | Milestone | Week |
|---|---|---|
| Edge-case string generator | M7 | 17 |
| Boundary value generator | M11 | 24 |
| k6 load test builder | M14 | 29 |
| Feature flag JSON builder | M18 | 36 |
| Snapshot diff viewer | M22 | 41 |
| Coverage report viewer (lcov) | M25 | 45 |
| JUnit XML viewer | M29 | 51 |
| HTTP request replayer | M33 | 56 |
| Pact contract viewer | M36 | 60 |
| Fuzz input generator | M39 | 64 |

### Performance

| Tool | Milestone | Week |
|---|---|---|
| Bundle size analyzer | M8 | 19 |
| Lighthouse report viewer | M11 | 24 |
| Performance budget calculator | M15 | 30 |
| JS benchmark runner | M19 | 37 |
| Heap snapshot viewer | M23 | 43 |
| Flame graph viewer | M26 | 47 |
| Chrome trace viewer | M30 | 52 |
| Latency percentile calculator (p50 / p95 / p99) | M34 | 57 |
| SLA / uptime calculator | M37 | 61 |
| Apdex calculator | M40 | 65 |

## 25. Docs, diagrams & math (40)

### Markdown

| Tool | Milestone | Week |
|---|---|---|
| **Markdown editor & live preview** ★ | M1 | 6 |
| **Markdown table generator** ★ | M2 | 8 |
| Markdown TOC generator | M5 | 14 |
| Markdown linter | M9 | 21 |
| Markdown → Confluence / Jira markup | M13 | 27 |
| Badge generator (shields) | M17 | 34 |
| Emoji shortcode lookup | M21 | 40 |
| GitHub-style README preview | M24 | 44 |
| Markdown link checker | M28 | 49 |
| Markdown → slides | M32 | 54 |

### Diagrams

| Tool | Milestone | Week |
|---|---|---|
| **Mermaid diagram editor** ★ | M4 | 12 |
| PlantUML editor | M6 | 16 |
| Graphviz (DOT) viewer | M10 | 23 |
| Sequence diagram builder | M14 | 29 |
| ASCII diagram / table drawer | M18 | 36 |
| Flowchart builder | M22 | 41 |
| C4 model diagram builder | M25 | 45 |
| Gantt chart from text | M29 | 51 |
| Mind map from Markdown | M33 | 56 |
| Sketch-style whiteboard | M36 | 60 |

### Code docs

| Tool | Milestone | Week |
|---|---|---|
| JSDoc / TSDoc generator | M7 | 17 |
| Python docstring generator | M11 | 24 |
| Code comment remover | M15 | 30 |
| Code → highlighted HTML | M19 | 37 |
| Encrypted code paste (pastebin) | M23 | 43 |
| Release notes from commits | M26 | 47 |
| ADR template | M30 | 52 |
| Design doc / RFC template | M34 | 57 |
| Swagger UI embed builder | M37 | 61 |
| Lines-of-code counter | M39 | 64 |

### Math

| Tool | Milestone | Week |
|---|---|---|
| Programmer calculator | M8 | 19 |
| Bitwise operation calculator | M12 | 26 |
| Matrix calculator | M16 | 32 |
| Expression evaluator | M20 | 39 |
| LaTeX equation preview | M23 | 43 |
| Statistics calculator | M27 | 48 |
| Combinatorics calculator | M31 | 53 |
| GCD / LCM & prime checker | M35 | 58 |
| Random distribution visualizer | M38 | 62 |
| Unit converter (length, mass, energy) | M40 | 65 |
