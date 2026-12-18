const express = require("express");
const path = require("path");

const {
    xmlToJson,
    jsonToXml,
    xmlToYaml,
    yamlToXml
} = require("./src/services/converter.service");

const {
    validateXsd
} = require("./src/services/validator.service");

const app = express();

const PORT = 3000;

// Middleware

app.use(express.json({ limit: "4mb" }));

app.use(
    express.static(
        path.join(__dirname, "public")
    )
);

// Status route

app.get("/api/status", (req, res) => {

    res.json({
        application: "DataBridge",
        status: "running",
        version: "1.0.0"
    });

});

// Conversion route

app.post("/api/convert", async (req, res) => {

    try {

        const {
            source,
            target,
            content,
            validate,
            xsd
        } = req.body || {};

        if (
            typeof content !== "string" ||
            content.trim() === ""
        ) {

            return res.status(400).json({
                success: false,
                error: "Content is required."
            });

        }

        const allowedModes = [
            "xml-json",
            "json-xml",
            "xml-yaml",
            "yaml-xml"
        ];

        const mode = source + "-" + target;

        if (!allowedModes.includes(mode)) {

            return res.status(400).json({
                success: false,
                error: "Unsupported conversion mode."
            });

        }

        if (
            Buffer.byteLength(content, "utf8") >
            500 * 1024
        ) {

            throw new Error(
                "Document is too large (maximum 500 KB)."
            );

        }

        if (
            validate !== undefined &&
            typeof validate !== "boolean"
        ) {

            throw new Error(
                "Invalid validation option."
            );

        }

        if (validate === true) {

            if (
                typeof xsd !== "string" ||
                xsd.trim() === ""
            ) {

                throw new Error(
                    "Please upload an XSD schema."
                );

            }

            if (
                Buffer.byteLength(xsd, "utf8") >
                500 * 1024
            ) {

                throw new Error(
                    "XSD schema is too large (maximum 500 KB)."
                );

            }

        }

        let result;

        // Validate input XML before conversion

        if (validate === true && source === "xml") {

            await validateXsd(content, xsd);

        }

        // XML to JSON

        if (source === "xml" && target === "json") {

            result = xmlToJson(content);

        }

        // JSON to XML

        else if (source === "json" && target === "xml") {

            result = jsonToXml(content);

        }

        // XML to YAML

        else if (source === "xml" && target === "yaml") {

            result = xmlToYaml(content);

        }

        // YAML to XML

        else if (source === "yaml" && target === "xml") {

            result = yamlToXml(content);

        }

        // Validate generated XML after conversion

        if (validate === true && target === "xml") {

            await validateXsd(result, xsd);

        }

        // Return conversion result

        return res.json({

            success: true,

            source: source,

            target: target,

            result: result,

            xsdValidated: validate === true

        });

    } catch (error) {

        return res.status(400).json({

            success: false,

            error: error.message

        });

    }

});

// Handle invalid HTTP request bodies

app.use((error, req, res, next) => {

    if (error.type === "entity.too.large") {

        return res.status(413).json({

            success: false,

            error: "Request is too large."

        });

    }

    if (error.type === "entity.parse.failed") {

        return res.status(400).json({

            success: false,

            error: "Invalid JSON request body."

        });

    }

    return res.status(500).json({

        success: false,

        error: "Internal server error."

    });

});

// Start server

app.listen(PORT, "127.0.0.1", () => {

    console.log("DataBridge server is running.");

    console.log(`http://localhost:${PORT}`);

});