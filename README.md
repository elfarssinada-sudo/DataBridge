
# DataBridge

### Connect. Convert. Simplify.

DataBridge is a web application designed to simplify data
exchange between XML, JSON and YAML.

It provides an intuitive interface for document conversion,
XML syntax checking and optional XSD schema validation.

## Features

- XML to JSON conversion
- JSON to XML conversion
- XML to YAML conversion
- YAML to XML conversion
- XML syntax validation
- Optional XSD schema validation
- Document upload
- Predefined examples
- Clipboard copying
- Result downloading
- Error handling
- Responsive user interface

## Technologies

| Technology | Purpose |
|---|---|
| HTML5 | Interface structure |
| CSS3 | Interface design |
| JavaScript | Frontend logic |
| Node.js | Backend runtime |
| Express.js | REST API |
| fast-xml-parser | XML parsing and generation |
| js-yaml | YAML parsing and generation |
| Java | XSD validation |
| Git | Version control |

## Project Architecture

DataBridge follows a client-server architecture with
separate services for conversion and XSD validation.

```mermaid
flowchart TD
    U[User] --> F[Browser Interface]

    subgraph Frontend
        F --> HTML[HTML and CSS]
        F --> JS[JavaScript]
    end

    JS -->|HTTP POST| API[Express REST API]

    subgraph Backend
        API --> C[Conversion Service]
        API --> V[Validation Service]

        C --> XML[fast-xml-parser]
        C --> JSON[Native JSON API]
        C --> YAML[js-yaml]

        V --> T[Temporary XML and XSD Files]
        V -->|Java subprocess| J[Java XSD Validator]
        T --> J
        J --> X[JAXP Validation API]
    end

    API -->|JSON Response| JS
```

## UML Diagrams

### Use Case Diagram

```mermaid
flowchart LR
    U[User]

    subgraph DataBridge
        A([Select Conversion Mode])
        B([Enter Document])
        C([Upload File])
        D([Load Example])
        E([Convert Document])
        F([Validate Against XSD])
        G([Upload XSD Schema])
        H([Copy Result])
        I([Download Result])
        J([Clear Editors])
    end

    U --- A
    U --- B
    U --- C
    U --- D
    U --- E
    U --- F
    U --- G
    U --- H
    U --- I
    U --- J

    F -.->|«extend»| E
```

### Sequence Diagram

```mermaid
sequenceDiagram
    actor U as User
    participant F as Frontend
    participant S as Express API
    participant C as Converter Service
    participant V as Validator Service
    participant J as Java Validator

    U->>F: Select conversion mode
    U->>F: Enter or upload document

    opt XSD validation enabled
        U->>F: Upload XSD schema
    end

    U->>F: Click Convert
    F->>S: POST /api/convert
    S->>S: Check request

    opt XSD enabled and source is XML
        S->>V: Validate input XML
        V->>J: Execute Java validator
        J-->>V: Validation outcome
        V-->>S: Return or throw error
    end

    alt Input rejected
        S-->>F: HTTP 400 Error
    else Input accepted
        S->>C: Convert document
        C-->>S: Result or conversion error

        alt Conversion failed
            S-->>F: HTTP 400 Error
        else Conversion succeeded
            opt XSD enabled and target is XML
                S->>V: Validate generated XML
                V->>J: Execute Java validator
                J-->>V: Validation outcome
                V-->>S: Return or throw error
            end

            alt Output validation failed
                S-->>F: HTTP 400 Error
            else Output accepted
                S-->>F: HTTP 200 Success
            end
        end
    end

    F-->>U: Display result or error
```

### Activity Diagram

```mermaid
flowchart TD
    A((Start)) --> B[Select Conversion Mode]
    B --> C[Enter or Upload Document]
    C --> D{Request Valid?}

    D -->|No| E[Display Error]
    D -->|Yes| F{XSD Enabled and Source XML?}

    F -->|Yes| G[Validate Input XML]
    G --> H{Valid Against XSD?}

    H -->|No| E
    H -->|Yes| I[Convert Document]
    F -->|No| I

    I --> J{Conversion Successful?}

    J -->|No| E
    J -->|Yes| K{XSD Enabled and Target XML?}

    K -->|Yes| L[Validate Generated XML]
    L --> M{Valid Against XSD?}

    M -->|No| E
    M -->|Yes| N[Display Result]
    K -->|No| N

    N --> O[Optional Copy or Download]
    O --> P((End))
    E --> P
```

## Project Structure

```text
DataBridge/
│
├── examples/
│
├── public/
│   ├── index.html
│   ├── style.css
│   └── app.js
│
├── src/
│   └── services/
│       ├── converter.service.js
│       ├── validator.service.js
│       └── XsdValidator.java
│
├── .gitignore
├── package.json
├── package-lock.json
├── server.js
└── README.md
```

## Installation

### Prerequisites

- Node.js
- npm
- Java JDK 11 or later
- Git

### Check the Environment

```bash
node -v
npm -v
java -version
javac -version
git --version
```

### Install Dependencies

Clone the repository using its GitHub URL,
open the project directory and run:

```bash
npm ci
```

### Start the Application

```bash
npm start
```

Open the application in your browser:

http://localhost:3000

## Usage

1. Select a conversion mode.
2. Paste a document, upload a file or load an example.
3. Optionally enable XSD validation.
4. Upload the corresponding XSD schema if required.
5. Click Convert document.
6. Copy or download the generated result.

## Supported Conversions

| Source | Target | Supported |
|---|---|---|
| XML | JSON | Yes |
| JSON | XML | Yes |
| XML | YAML | Yes |
| YAML | XML | Yes |
| JSON | YAML | No |
| YAML | JSON | No |

XML is the central format of DataBridge.

## XSD Validation

DataBridge supports two levels of XML verification:

### XML Syntax Validation

Checks the basic syntactic correctness of XML documents.

### XSD Schema Validation

Checks whether an XML document conforms to the
structure, data types and restrictions defined
in an XML Schema.

When XSD validation is enabled:

- XML input is validated before conversion.
- Generated XML is validated before being returned.
- Invalid documents are rejected.
- Validation errors are displayed to the user.

The validation service uses Java's standard
JAXP validation API.

## REST API

### Application Status

```http
GET /api/status
```

### Convert Document

```http
POST /api/convert
Content-Type: application/json
```

Example request:

```json
{
    "source": "xml",
    "target": "json",
    "content": "<product><name>Laptop</name></product>",
    "validate": false
}
```

Example successful response:

```json
{
    "success": true,
    "source": "xml",
    "target": "json",
    "result": "{\n    \"product\": {\n        \"name\": \"Laptop\"\n    }\n}",
    "xsdValidated": false
}
```

To enable schema validation, set `validate` to `true`
and provide the XSD document as a string in the
`xsd` property.

Example error response:

```json
{
    "success": false,
    "error": "Please upload an XSD schema."
}
```

### HTTP Status Codes

| Code | Description |
|---|---|
| 200 | Successful conversion |
| 400 | Invalid request or document |
| 413 | HTTP request body too large |
| 500 | Internal server error |

## Conversion Rules

| XML Construct | JSON/YAML Representation |
|---|---|
| Element | Property |
| Attribute | Property prefixed with @ |
| Repeated elements | Array or sequence |
| Text with attributes | #text property |
| Namespace declaration | @xmlns property |
| Empty element | Empty string |

XML text and attribute values are intentionally
preserved as strings.

## Conversion Example

### XML Input

```xml
<product id="101">
    <name>Laptop</name>
    <price>899.99</price>
</product>
```

### JSON Output

```json
{
    "product": {
        "name": "Laptop",
        "price": "899.99",
        "@id": "101"
    }
}
```

### YAML Output

```yaml
product:
    name: Laptop
    price: '899.99'
    '@id': '101'
```

## Security

DataBridge implements basic security measures:

- Document and schema size restrictions.
- Server-side request verification.
- DOCTYPE rejection.
- Restricted external DTD and schema access.
- Java validation subprocess timeout.
- Temporary file cleanup.
- Local loopback server binding.
- Error handling.

The application is intended for local development
and has not undergone a comprehensive security audit.

## Testing

Manual testing covers:

- All four conversion modes.
- Valid and invalid XML documents.
- XSD schema restrictions.
- XML attributes.
- XML namespaces.
- Repeated elements.
- Special characters.
- Empty elements.
- Mixed content.
- Round-trip conversions.
- File upload, copy and download.
- Invalid requests and file size restrictions.

An automated test suite is not currently included.


### Test Documents

The `examples/` directory contains intentionally valid
and invalid documents for testing.

| File | Purpose |
|---|---|
| `students.xml` | Valid XML document |
| `students.xsd` | XML Schema definition |
| `invalid-syntax.xml` | Test XML syntax error handling |
| `invalid-schema.xml` | Test XSD validation error handling |

The invalid documents contain deliberate errors
and are provided for testing purposes.


## Limitations

- XSD 1.0 support.
- External schema imports and includes are restricted.
- Input documents and schemas are limited to 500 KB each.
- Mixed XML content ordering may not be preserved.
- XML comments and declarations may not be preserved.
- Exact lossless round-trip conversion is not guaranteed.
- Java is required for XSD validation.

## Future Improvements

- Automated unit and integration tests.
- Order-preserving XML conversion.
- Improved validation diagnostics.
- Syntax highlighting.
- Dark and light themes.
- Production deployment and additional security hardening.

## References

- [W3C XML](https://www.w3.org/TR/xml/)
- [W3C XML Schema](https://www.w3.org/TR/xmlschema-0/)
- [Node.js](https://nodejs.org/)
- [Express.js](https://expressjs.com/)
- [fast-xml-parser](https://github.com/NaturalIntelligence/fast-xml-parser)
- [js-yaml](https://github.com/nodeca/js-yaml)
- [Java XML Validation API](https://docs.oracle.com/en/java/javase/24/docs/api/java.xml/javax/xml/validation/package-summary.html)

---

**DataBridge — Your bridge between data formats.**
