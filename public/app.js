// Get HTML elements

const input = document.getElementById("input");
const output = document.getElementById("output");

const sourceLabel = document.getElementById("sourceLabel");
const targetLabel = document.getElementById("targetLabel");

const convertBtn = document.getElementById("convertBtn");
const clearBtn = document.getElementById("clearBtn");
const exampleBtn = document.getElementById("exampleBtn");
const uploadBtn = document.getElementById("uploadBtn");
const copyBtn = document.getElementById("copyBtn");
const downloadBtn = document.getElementById("downloadBtn");

const fileInput = document.getElementById("fileInput");
const statusMessage = document.getElementById("status");

const modeButtons = document.querySelectorAll(".mode");

// XSD elements

const validateCheckbox =
    document.getElementById("validateXsd");

const xsdControls =
    document.getElementById("xsdControls");

const uploadXsdBtn =
    document.getElementById("uploadXsdBtn");

const xsdFileInput =
    document.getElementById("xsdFileInput");

const xsdFileName =
    document.getElementById("xsdFileName");

const removeXsdBtn =
    document.getElementById("removeXsdBtn");

// Default values

let source = "xml";
let target = "json";

let xsdContent = "";

// Example documents

const examples = {

    xml: `<?xml version="1.0" encoding="UTF-8"?>
<products>
    <product id="101">
        <name>Laptop</name>
        <category>Electronics</category>
        <price>899.99</price>
        <currency>USD</currency>
        <available>true</available>
    </product>
    <product id="102">
        <name>Headphones</name>
        <category>Accessories</category>
        <price>79.99</price>
        <currency>USD</currency>
        <available>true</available>
    </product>
</products>`,

    json: `{
    "products": {
        "product": [
            {
                "@id": "101",
                "name": "Laptop",
                "category": "Electronics",
                "price": "899.99",
                "currency": "USD",
                "available": "true"
            },
            {
                "@id": "102",
                "name": "Headphones",
                "category": "Accessories",
                "price": "79.99",
                "currency": "USD",
                "available": "true"
            }
        ]
    }
}`,

    yaml: `products:
    product:
        - "@id": "101"
          name: Laptop
          category: Electronics
          price: "899.99"
          currency: USD
          available: "true"
        - "@id": "102"
          name: Headphones
          category: Accessories
          price: "79.99"
          currency: USD
          available: "true"`

};

// Display status messages

function showStatus(message, type = "info") {

    statusMessage.textContent = message;

    statusMessage.className = type;

}

// Clear previous result

function clearResult() {

    output.value = "";

    copyBtn.disabled = true;

    downloadBtn.disabled = true;

    showStatus("");

}

// Enable or disable controls

function setBusy(busy) {

    convertBtn.disabled = busy;
    uploadBtn.disabled = busy;
    exampleBtn.disabled = busy;
    clearBtn.disabled = busy;

    validateCheckbox.disabled = busy;
    uploadXsdBtn.disabled = busy;

    removeXsdBtn.disabled =
        busy || !xsdContent;

    input.readOnly = busy;

    modeButtons.forEach(button => {

        button.disabled = busy;

    });

}

// Select conversion mode

modeButtons.forEach(button => {

    button.addEventListener("click", () => {

        const previousSource = source;

        modeButtons.forEach(btn => {

            btn.classList.remove("active");

            btn.setAttribute(
                "aria-pressed",
                "false"
            );

        });

        button.classList.add("active");

        button.setAttribute(
            "aria-pressed",
            "true"
        );

        source = button.dataset.source;

        target = button.dataset.target;

        sourceLabel.textContent =
            source.toUpperCase();

        targetLabel.textContent =
            target.toUpperCase();

        if (source !== previousSource) {

            input.value = "";

        }

        clearResult();

    });

});

// Clear result when input changes

input.addEventListener("input", clearResult);

// Enable or disable XSD validation

validateCheckbox.addEventListener("change", () => {

    xsdControls.hidden =
        !validateCheckbox.checked;

    clearResult();

    if (validateCheckbox.checked) {

        showStatus(
            xsdContent
                ? "XSD validation enabled."
                : "Please upload an XSD schema.",
            "info"
        );

    } else {

        showStatus(
            "XSD validation disabled.",
            "info"
        );

    }

});

// Open XSD file selector

uploadXsdBtn.addEventListener("click", () => {

    xsdFileInput.click();

});

// Read selected XSD file

xsdFileInput.addEventListener("change", async () => {

    const file = xsdFileInput.files[0];

    if (!file) {

        return;

    }

    setBusy(true);

    try {

        if (!file.name.toLowerCase().endsWith(".xsd")) {

            throw new Error(
                "Please select an XSD file."
            );

        }

        if (file.size > 500 * 1024) {

            throw new Error(
                "XSD file is too large (maximum 500 KB)."
            );

        }

        const schema = await file.text();

        if (!schema.trim()) {

            throw new Error(
                "The XSD file is empty."
            );

        }

        xsdContent = schema;

        xsdFileName.textContent = file.name;

        xsdFileName.classList.add("loaded");

        clearResult();

        showStatus(
            "XSD schema loaded: " + file.name,
            "success"
        );

    } catch (error) {

        showStatus(
            error.message,
            "error"
        );

    } finally {

        xsdFileInput.value = "";

        setBusy(false);

    }

});

// Remove XSD schema

removeXsdBtn.addEventListener("click", () => {

    xsdContent = "";

    xsdFileInput.value = "";

    xsdFileName.textContent =
        "No schema selected";

    xsdFileName.classList.remove("loaded");

    removeXsdBtn.disabled = true;

    clearResult();

    showStatus(
        "XSD schema removed.",
        "info"
    );

});

// Convert document

convertBtn.addEventListener("click", async () => {

    const content = input.value;

    const validate = validateCheckbox.checked;

    clearResult();

    if (content.trim() === "") {

        showStatus(
            "Please enter a document.",
            "error"
        );

        return;

    }

    if (validate && !xsdContent.trim()) {

        showStatus(
            "Please upload an XSD schema.",
            "error"
        );

        return;

    }

    setBusy(true);

    convertBtn.textContent =
        validate
            ? "Validating and converting..."
            : "Converting...";

    showStatus(
        validate
            ? "Validating XML against the XSD schema..."
            : "Processing your document...",
        "info"
    );

    try {

        const response = await fetch("/api/convert", {

            method: "POST",

            headers: {

                "Content-Type": "application/json"

            },

            body: JSON.stringify({

                source: source,

                target: target,

                content: content,

                validate: validate,

                xsd: validate ? xsdContent : ""

            })

        });

        const data = await response.json();

        if (!response.ok || !data.success) {

            throw new Error(

                data.error || "Conversion failed."

            );

        }

        output.value = data.result;

        copyBtn.disabled = false;

        downloadBtn.disabled = false;

        if (data.xsdValidated) {

            showStatus(

                "XSD validation passed. Conversion successful: " +

                source.toUpperCase() +

                " → " +

                target.toUpperCase(),

                "success"

            );

        } else {

            showStatus(

                "Conversion successful: " +

                source.toUpperCase() +

                " → " +

                target.toUpperCase(),

                "success"

            );

        }

    } catch (error) {

        clearResult();

        showStatus(

            error.message,

            "error"

        );

    } finally {

        setBusy(false);

        convertBtn.textContent =
            "↔ Convert document";

    }

});

// Load example document

exampleBtn.addEventListener("click", () => {

    input.value = examples[source];

    clearResult();

    showStatus(

        "Example loaded successfully.",

        "info"

    );

});

// Clear editors

clearBtn.addEventListener("click", () => {

    input.value = "";

    clearResult();

    input.focus();

});

// Open document file selector

uploadBtn.addEventListener("click", () => {

    fileInput.click();

});

// Read selected document

fileInput.addEventListener("change", async () => {

    const file = fileInput.files[0];

    if (!file) {

        return;

    }

    setBusy(true);

    try {

        const extension = file.name
            .split(".")
            .pop()
            .toLowerCase();

        const fileFormat = extension === "yml"
            ? "yaml"
            : extension;

        if (fileFormat !== source) {

            throw new Error(

                "Please select a " +

                source.toUpperCase() +

                " file."

            );

        }

        if (file.size > 500 * 1024) {

            throw new Error(

                "The selected file is too large (maximum 500 KB)."

            );

        }

        input.value = await file.text();

        clearResult();

        showStatus(

            "File loaded: " + file.name,

            "success"

        );

    } catch (error) {

        showStatus(

            error.message,

            "error"

        );

    } finally {

        fileInput.value = "";

        setBusy(false);

    }

});

// Copy converted document

copyBtn.addEventListener("click", async () => {

    if (output.value.trim() === "") {

        showStatus(

            "No result to copy.",

            "error"

        );

        return;

    }

    try {

        await navigator.clipboard.writeText(
            output.value
        );

        showStatus(

            "Result copied to clipboard.",

            "success"

        );

    } catch (error) {

        showStatus(

            "Unable to copy. Please copy manually.",

            "error"

        );

    }

});

// Download converted document

downloadBtn.addEventListener("click", () => {

    if (output.value.trim() === "") {

        showStatus(

            "No result to download.",

            "error"

        );

        return;

    }

    const mimeTypes = {

        xml: "application/xml",

        json: "application/json",

        yaml: "application/yaml"

    };

    const blob = new Blob(

        [output.value],

        {

            type: mimeTypes[target] + ";charset=utf-8"

        }

    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download =
        "databridge-result." + target;

    document.body.appendChild(link);

    link.click();

    link.remove();

    setTimeout(() => {

        URL.revokeObjectURL(url);

    }, 1000);

    showStatus(

        "Download started.",

        "success"

    );

});

// Initial state

copyBtn.disabled = true;

downloadBtn.disabled = true;

removeXsdBtn.disabled = true;

validateCheckbox.checked = false;

xsdControls.hidden = true;