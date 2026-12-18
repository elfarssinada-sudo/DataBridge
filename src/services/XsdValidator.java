import java.io.File;

import javax.xml.XMLConstants;
import javax.xml.transform.stream.StreamSource;
import javax.xml.validation.Schema;
import javax.xml.validation.SchemaFactory;
import javax.xml.validation.Validator;

import org.xml.sax.SAXException;
import org.xml.sax.SAXParseException;

public class XsdValidator {

    public static void main(String[] args) {

        if (args.length != 2) {

            System.err.println(
                "XML and XSD files are required."
            );

            System.exit(2);
        }

        try {

            File xmlFile = new File(args[0]);
            File xsdFile = new File(args[1]);

            SchemaFactory factory =
                SchemaFactory.newInstance(
                    XMLConstants.W3C_XML_SCHEMA_NS_URI
                );

            factory.setFeature(
                XMLConstants.FEATURE_SECURE_PROCESSING,
                true
            );

            factory.setProperty(
                XMLConstants.ACCESS_EXTERNAL_DTD,
                ""
            );

            factory.setProperty(
                XMLConstants.ACCESS_EXTERNAL_SCHEMA,
                ""
            );

            Schema schema = factory.newSchema(xsdFile);

            Validator validator = schema.newValidator();

            validator.setProperty(
                XMLConstants.ACCESS_EXTERNAL_DTD,
                ""
            );

            validator.setProperty(
                XMLConstants.ACCESS_EXTERNAL_SCHEMA,
                ""
            );

            validator.validate(
                new StreamSource(xmlFile)
            );

            System.out.println(
                "XML is valid according to the XSD schema."
            );

        } catch (SAXParseException e) {

            System.err.println(
                "Line " + e.getLineNumber()
                + ", column " + e.getColumnNumber()
                + ": " + e.getMessage()
            );

            System.exit(1);

        } catch (SAXException e) {

            System.err.println(e.getMessage());

            System.exit(1);

        } catch (Exception e) {

            System.err.println(
                "Validation error: " + e.getMessage()
            );

            System.exit(2);

        }

    }

}