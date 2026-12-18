const {
    XMLParser,
    XMLValidator,
    XMLBuilder
} = require("fast-xml-parser");

const yaml = require("js-yaml");

// XML parser configuration
const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: "@",
    textNodeName: "#text",
    parseTagValue: false,
    parseAttributeValue: false,
    removeNSPrefix: false,
    ignoreDeclaration: true,
    ignorePiTags: true,
    processEntities: true
});

// XML builder configuration
const builder = new XMLBuilder({
    ignoreAttributes: false,
    attributeNamePrefix: "@",
    textNodeName: "#text",
    format: true,
    indentBy: "    ",
    suppressEmptyNode: true,
    suppressBooleanAttributes: false
});

// Validate XML syntax
function validateXml(content) {

    if (/<!DOCTYPE/i.test(content)) {
        throw new Error("DOCTYPE declarations are not supported.");
    }

    const validation = XMLValidator.validate(content);

    if (validation !== true) {
        throw new Error(validation.err.msg);
    }
}

// Validate and parse XML
function parseXml(content) {

    validateXml(content);

    return parser.parse(content);
}

// Check the intermediate data structure
function checkData(data, ancestors = new Set(), depth = 0) {

    if (depth > 100) {
        throw new Error("Document nesting is too deep.");
    }

    if (data === null || typeof data !== "object") {
        return;
    }

    if (ancestors.has(data)) {
        throw new Error("Circular references are not supported.");
    }

    ancestors.add(data);

    for (const value of Object.values(data)) {
        checkData(value, ancestors, depth + 1);
    }

    ancestors.delete(data);
}

// Generate XML
function buildXml(data) {

    if (
        data === null ||
        typeof data !== "object" ||
        Array.isArray(data)
    ) {
        throw new Error("Input must contain a root object.");
    }

    const keys = Object.keys(data);

    if (keys.length !== 1) {
        throw new Error(
            "Input must contain exactly one root property."
        );
    }

    const root = keys[0];

    if (
        root.startsWith("@") ||
        root === "#text" ||
        Array.isArray(data[root])
    ) {
        throw new Error("Invalid XML root element.");
    }

    checkData(data);

    const xml = builder.build(data);

    validateXml(xml);

    return xml;
}

// XML to JSON
function xmlToJson(content) {

    const data = parseXml(content);

    return JSON.stringify(data, null, 4);
}

// JSON to XML
function jsonToXml(content) {

    const data = JSON.parse(content);

    return buildXml(data);
}

// XML to YAML
function xmlToYaml(content) {

    const data = parseXml(content);

    return yaml.dump(data, {
        indent: 4,
        noRefs: true
    });
}

// YAML to XML
function yamlToXml(content) {

    const data = yaml.load(content, {
        schema: yaml.JSON_SCHEMA
    });

    return buildXml(data);
}

// Export all conversion functions
module.exports = {
    xmlToJson,
    jsonToXml,
    xmlToYaml,
    yamlToXml
};