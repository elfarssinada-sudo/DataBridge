const fs = require("fs/promises");
const os = require("os");
const path = require("path");

const { execFile } = require("child_process");
const { promisify } = require("util");

const execFileAsync = promisify(execFile);

async function validateXsd(xml, xsd) {

    if (typeof xml !== "string" || !xml.trim()) {

        throw new Error("XML content is required.");

    }

    if (typeof xsd !== "string" || !xsd.trim()) {

        throw new Error("An XSD schema is required.");

    }

    if (/<!DOCTYPE/i.test(xml) ||
        /<!DOCTYPE/i.test(xsd)) {

        throw new Error(
            "DOCTYPE declarations are not supported."
        );

    }

    const tempDirectory = await fs.mkdtemp(
        path.join(os.tmpdir(), "databridge-")
    );

    try {

        const xmlPath = path.join(
            tempDirectory,
            "document.xml"
        );

        const xsdPath = path.join(
            tempDirectory,
            "schema.xsd"
        );

        await fs.writeFile(
            xmlPath,
            xml,
            "utf8"
        );

        await fs.writeFile(
            xsdPath,
            xsd,
            "utf8"
        );

        const validatorPath = path.join(
            __dirname,
            "XsdValidator.java"
        );

        await execFileAsync(
            "java",
            [
                validatorPath,
                xmlPath,
                xsdPath
            ],
            {
                timeout: 15000,
                maxBuffer: 1024 * 1024,
                windowsHide: true,
                encoding: "utf8"
            }
        );

        return true;

    } catch (error) {

        if (error.code === "ENOENT") {

            throw new Error(
                "Java is not installed or is not available in PATH."
            );

        }

        if (error.killed) {

            throw new Error(
                "XSD validation timed out."
            );

        }

        const message =
            error.stderr?.trim() ||
            error.message;

        throw new Error(
            "XSD validation failed: " + message
        );

    } finally {

        await fs.rm(tempDirectory, {
            recursive: true,
            force: true
        });

    }

}

module.exports = {
    validateXsd
};