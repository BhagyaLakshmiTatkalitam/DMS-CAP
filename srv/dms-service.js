const cds = require('@sap/cds');
const FormData = require('form-data');
const stream = require('stream');
const { OpenApiRequestBuilder } = require('@sap-cloud-sdk/openapi');
const { executeHttpRequest, getDestination } = require("@sap-cloud-sdk/core");


module.exports = cds.service.impl(async function () {

    const dms = await cds.connect.to('dms');
    const repoId = "79fa6e2e-ef0c-4caf-8b14-4fc288b20a1c";
    // Upload
    this.on('uploadDocument', async (req) => {

        const { objectId, fileName, content } = req.data;

        //     const formData = new FormData();
        //     formData.append("cmisaction", "createDocument");
        //     formData.append("propertyId[0]", "cmis:name");
        //     formData.append("propertyValue[0]", fileName);
        //     formData.append("propertyId[1]", "cmis:objectTypeId");
        //     formData.append("propertyValue[1]", "cmis:document");
        //     formData.append("file", Buffer.from(content, 'base64'), {
        //         filename: fileName,
        //         contentType: mimeType
        //     });

        //     const path = `/browser/${repoId}/root/?objectId=${objectId}`;

        //     await dms.send({
        //         method: "POST",

        //         path: path,
        //         data: formData.getBuffer(),
        //         headers: {
        //             ...formData.getHeaders(),
        //             'Accept': 'application/json'
        //         }
        //     });

        //     return "Uploaded Successfully";


        // 1. Target the root. We will specify the folder inside the form.

        // const uploadPath = `/browser/${repoId}/root/doc_3ff36044-9b89-410d-b50b-3c219f46497e`;
        const uploadPath = `/browser/${repoId}/root/?objectId=${objectId}`;

        const form = new FormData();

        form.append('cmisaction', 'createDocument');

        form.append('propertyId[0]', 'cmis:objectTypeId');

        form.append('propertyValue[0]', 'cmis:document');

        form.append('propertyId[1]', 'cmis:name');

        form.append('propertyValue[1]', fileName);

        form.append('succinct', 'true');

        form.append('filename', fileName);

        form.append('includeAllowableActions', 'true');

        const buffer = Buffer.from(content, 'base64');
        form.append('content', buffer, {

            filename: fileName,

            contentType: req.data.mediaType || 'application/octet-stream'

        });

        try {
            console.log("-------------------------------------------\n\n")
            const response = await dms.send({

                method: 'POST',
                timeout: 5000,

                path: uploadPath,

                data: form.getBuffer(), // Send the full buffer instead of the stream object

                headers: {

                    ...form.getHeaders(),

                    'Accept': 'application/json'

                }

            });

            return JSON.stringify(response);

        } catch (err) {

            req.error(500, "Upload failed: " + err);

        }


    });


    // Get Documents
    this.on('getDocuments', async (req) => {
        console.log("user",req.user.id);
        // const { objectId } = req.data;
        // console.log(objectId,"mmmmmmmmmmmmmmmmmmmmmmmmm");

        // const path = `/browser/${repoId}/root/${objectId}`;

        // const result = await dms.send({
        //     method: "GET",
        //     path: path,

        // });

        // const documents = result.objects.map(obj => ({
        //     objectId: obj.object.properties["cmis:objectId"].value,
        //     fileName: obj.object.properties["cmis:name"].value,
        //     mimeType: obj.object.properties["cmis:contentStreamMimeType"].value,
        //     createdAt: obj.object.properties["cmis:creationDate"].value
        // }));

        // return documents;
        try {

            //  const repoId = '0648bb78-88ca-4e7d-a999-087eecf8fbe4';
            const { objectId } = req.data;

            const rootDocuments = await dms.get(`/browser/${repoId}/root/?objectId=${objectId}`);

            console.log('List of Root Documents found:', rootDocuments);

            return rootDocuments;

        } catch (err) {

            console.error('Error fetching rootDocuments:', err.message);

            req.error(500, err.Message);

        }

    });


    //  Download


    // this.on('downloadDocument', async (req) => {
    //     const { cmisObjectId } = req.data;

    //     // ✅ Use OpenApiRequestBuilder to bypass CAP's UTF-8 conversion
    //     const fileBuffer = await new OpenApiRequestBuilder(
    //         'GET',
    //         `/browser/${repoId}/root?objectId=${cmisObjectId}&cmisselector=content`
    //     )
    //         .addCustomRequestConfiguration({ responseType: 'arraybuffer' })
    //         .execute({ destinationName: 'dms' });

    //     // ✅ Convert raw buffer to base64 and return
    //     return Buffer.from(fileBuffer).toString('base64');
    // });
    //    this.on("downloadDocument", async (req) => {
    //     try {
    //         const objectId = req.data.objectId;

    //         const response = await dms.send({
    //             method: "GET",
    //             path: `/browser/${repoId}/root?cmisselector=content&objectId=${objectId}&download=attachment`,
    //             responseType: "arraybuffer" 
    //         });


    //         const buffer = response.data || response; 
    //         console.log("response",response);

    //         //  Set headers
    //         req._.res.setHeader("Content-Type", "application/octet-stream");
    //         req._.res.setHeader("Content-Disposition", 'attachment; filename="document.pdf"');

    //         //  Send the raw buffer and end the request
    //         req._.res.end(buffer);

    //     } catch (err) {
    //         console.error("DOWNLOAD ERROR:", err);
    //         req.error(500, "Download failed");
    //     }
    // });
    this.on("downloadDocument", async (req) => {
        // console.log("dfghjkl")

        const LOG = cds.log('dms-download');

        try {

            LOG.info('Download request received');

            const { objectId } = req.data;

            // Validate request input
            if (!objectId) {
                LOG.error('Missing objectId in request');
                req._.res.status(400).send("objectId is required");
                return null;
            }

            LOG.info(`ObjectId received: ${objectId}`);
            // LOG.info(`FolderId received: ${folderId}`);

            // In real case you may fetch filename from DMS
            // const filename = "download.png";

            // if (!filename) {
            //     LOG.warn(`Filename not found for objectId: ${objectId}`);
            //     req._.res.status(404).send("File not found");
            //     return null;
            // }

            // LOG.info(`Preparing to fetch file from DMS. Filename: ${filename}`);

            // Get destination
            let destination;
            try {
                destination = await getDestination('DMS_DEST');
                LOG.info('Destination DMS_DEST retrieved successfully');
            } catch (destError) {
                LOG.error('Failed to retrieve destination', destError);
                req._.res.status(500).send("Destination configuration error");
                return null;
            }

            // Construct CMIS content URL
            const url = `/browser/${repoId}/root?objectId=${objectId}&cmisselector=content`;

            LOG.info(`Calling DMS URL: ${url}`);

            // Call DMS
            let response;
            try {

                response = await executeHttpRequest(destination, {
                    method: "GET",
                    url: url,
                    responseType: "arraybuffer"
                });

                LOG.info(`DMS responded with status: ${response.status}`);
                console.log("response got_")

            } catch (httpError) {

                LOG.error('DMS request failed');

                if (httpError.response) {
                    LOG.error(`DMS status: ${httpError.response.status}`);
                    LOG.error(httpError.response.data);
                } else {
                    LOG.error(httpError.message);
                }

                req._.res.status(500).send("Error while retrieving file from DMS");
                return null;
            }

            // Send file to client
            try {

                // req._.res.setHeader("Content-Type", "application/octet-stream");
                // req._.res.setHeader("Content-Disposition", `attachment; filename="download"`);

                // req._.res.end(response.data);
                req._.res.setHeader(
                    "Content-Type",
                    response.headers["content-type"] || "application/octet-stream"
                );

                req._.res.setHeader(
                    "Content-Disposition",
                    response.headers["content-disposition"] || `attachment; filename="download"`
                );

                req._.res.end(response.data);

                LOG.info(`File downloaded successfully`);

            } catch (streamError) {

                LOG.error('Error while streaming file to client', streamError);

                req._.res.status(500).send("File streaming failed");

            }

        } catch (unexpectedError) {

            LOG.error('Unexpected error occurred', unexpectedError);

            req._.res.status(500).send("Unexpected server error");

        }

        return null;
    });

    

 

this.on('deleteDocument', async (req) => {

    const { objectId } = req.data;

    console.log("Deleting object:", objectId);

    let destination = await getDestination('DMS_DEST');

    const body =
        `cmisaction=delete&objectId=${encodeURIComponent(objectId)}&allVersions=true`;

    try {

        const response = await executeHttpRequest(destination, {
            method: "POST",
            url: `/browser/${repoId}/root`,
            headers: {
                "Content-Type": "application/x-www-form-urlencoded"
            },
            data: body
        });

        console.log("Delete success");

        return "Document deleted successfully";

    } catch (error) {

        console.log("REAL STATUS:", error.response?.status);
        console.log("REAL BODY:", error.response?.data);

        req.error(500, "Failed to delete document");
    }

});
this.on('createFolder', async (req) => {

    const { parentId, folderName } = req.data;

    console.log("Creating folder:", folderName, "inside:", parentId);

    let destination = await getDestination('DMS_DEST');

    const body =
        `cmisaction=createFolder` +
        `&propertyId[0]=cmis:objectTypeId` +
        `&propertyValue[0]=cmis:folder` +
        `&propertyId[1]=cmis:name` +
        `&propertyValue[1]=${encodeURIComponent(folderName)}` +
        `&succinct=true`;

    try {

        const response = await executeHttpRequest(destination, {
            method: "POST",
            url: `/browser/${repoId}/root/?objectId=${parentId}`,
            headers: {
                "Content-Type": "application/x-www-form-urlencoded"
            },
            data: body
        });

        console.log("Folder created:", response.data);

        return "Folder created successfully";

    } catch (error) {

        console.log("REAL STATUS:", error.response?.status);
        console.log("REAL BODY:", error.response?.data);

        req.error(500, "Failed to create folder");
    }

});

});

// this.on('downloadDocument', async (req) => {
//   try {

//     const objectId = req.data.objectId;

//     const destination = await getDestination({
//       destinationName: "DMS_DEST"
//     });

//     const response = await executeHttpRequest(destination, {
//       method: "GET",
//       url: `/browser/${repoId}/root?cmisselector=content&objectId=${objectId}`,
//       responseType: "arraybuffer"
//     });

//     req._.res.setHeader("Content-Type", "application/octet-stream");
//     req._.res.setHeader("Content-Disposition", `attachment; filename="document"`);

//     req._.res.end(response.data);

//   } catch (error) {

//     console.error("Download Error:", error);
//     req._.res.status(500).send("Download failed");

//   }

//   return null;
// });
// this.on('downloadDocument', async (req) => {
//     const { cmisObjectId } = req.data;
//     try {
//         const response = await dms.send({
//             method: "GET",
//             path: `/browser/${repoId}/root?objectId=${cmisObjectId}&cmisselector=content`,
//             responseType: 'arraybuffer' // Correct: returns binary Buffer
//         });

//         // const base64Content = Buffer.from(response).toString('base64');
//         const base64Content = Buffer.from(response, 'binary').toString('base64');


//         console.log("Verified Base64:", base64Content);
//         return {
//             content: base64Content,
//             mimeType: "image/png", // Suggestion: fetch this from DMS properties if possible
//             fileName: "document.png"
//         };
//     } catch (err) {
//         console.error("DMS Download Error:", err);
//         req.error(500, "Download failed");
//     }
// });

// this.on('downloadDocument', async (req) => {

//     const { cmisObjectId } = req.data;

//     if (!cmisObjectId) {
//         return req.error(400, "cmisObjectId is required");
//     }

//     try {

//         const response = await dms.send({
//             method: "GET",
//             path: `/browser/${repoId}/root/doc_3ff36044-9b89-410d-b50b-3c219f46497e?cmisselector=content&objectId=${cmisObjectId}`,
//             responseType: "arraybuffer"   // 🔥 VERY IMPORTANT
//         });

//         // Convert ArrayBuffer to Base64 correctly
//         const base64 = Buffer.from(response.data).toString("base64");

//         return base64;

//     } catch (error) {
//         console.error("Download error:", error);
//         req.error(500, "Download failed");
//     }
// });
// this.on('downloadDocument', async (req) => {

//     const { cmisObjectId } = req.data;

//     const response = await dms.get(
//         `/browser/${repoId}/root?cmisselector=content&objectId=${cmisObjectId}`
//     );

//     req._.res.setHeader("Content-Type", "application/octet-stream");
//     req._.res.send(response);
// });


