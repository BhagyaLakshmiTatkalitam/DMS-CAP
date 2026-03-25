sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/ui/core/util/File",
    "sap/m/MessageBox"
], function (Controller, JSONModel, MessageToast, File, MessageBox) {
    "use strict";

    return Controller.extend("dmstestui5.controller.View1", {

        onInit: function () {

            // JSON model for table binding
            const oJsonModel = new JSONModel({
                documents: []
            });

            this.getView().setModel(oJsonModel);

            // Load documents on start
            this.loadDocuments();
        },
        getBaseURL: function () {
            return sap.ui.require.toUrl("dmstest-ui5");
        },


        // Store selected file
        onFileChange: function (oEvent) {
            this._file = oEvent.getParameter("files")[0];
        },



        loadDocuments: async function () {

            try {

                const oModel = this.getOwnerComponent().getModel();

                const oAction = oModel.bindContext("/getDocuments(...)");

                oAction.setParameter("objectId", "47zhStzVozjspPzkj6dhxghaKdgIlbtDS4wqPia7AxE");

                await oAction.execute();

                const oResult = oAction.getBoundContext().getObject();
                console.log("results", oResult);

                this.getView().getModel().setProperty("/documents", oResult.value[0].objects || []);

            } catch (error) {
                MessageBox.error("Failed to load documents");
                console.error(error);
            }
        },



        // onUpload: function () {

        //     if (!this._file) {
        //         MessageToast.show("Please select a file first");
        //         return;
        //     }

        //     const reader = new FileReader();

        //     reader.onload = async (e) => {

        //         const base64 = e.target.result.split(",")[1];
        //         console.log(base64);

        //         try {

        //             const oModel = this.getOwnerComponent().getModel();

        //             const oAction = oModel.bindContext("/uploadDocument(...)");

        //             oAction.setParameter("objectId", "47zhStzVozjspPzkj6dhxghaKdgIlbtDS4wqPia7AxE");
        //             oAction.setParameter("fileName", this._file.name);
        //             oAction.setParameter("mimeType", this._file.type);
        //             oAction.setParameter("content", base64);

        //             await oAction.execute();

        //             MessageToast.show("File uploaded successfully");

        //             this._file = null;
        //             this.byId("fileUploader").clear();

        //             this.loadDocuments();

        //         } catch (error) {
        //             MessageBox.error("Upload failed");
        //             console.error(error);
        //         }
        //     };

        //     reader.readAsDataURL(this._file);
        // },


        // -------------------------
        // DOWNLOAD DOCUMENT (V4 FIXED)
        // -------------------------
        // onDownload: async function (oEvent) {

        //     const oRowData = oEvent.getSource().getBindingContext().getObject();

        //     try {

        //         const oModel = this.getOwnerComponent().getModel();

        //         const oAction = oModel.bindContext("/downloadDocument(...)");

        //         oAction.setParameter("cmisObjectId", oRowData.objectId);

        //         await oAction.execute();

        //         const oResult = oAction.getBoundContext().getObject();

        //         const link = document.createElement("a");
        //         link.href = "data:application/octet-stream;base64," + oResult.value;
        //         link.download = oRowData.fileName;
        //         link.click();

        //     } catch (error) {
        //         MessageBox.error("Download failed");
        //         console.error(error);
        //     }
        // }
        onUpload: function () {

            if (!this._file) {
                sap.m.MessageToast.show("Please select a file first");
                return;
            }

            const reader = new FileReader();

            reader.onload = async (e) => {

                const base64 = e.target.result.split(",")[1];

                try {

                    const oModel = this.getOwnerComponent().getModel();
                    const oAction = oModel.bindContext("/uploadDocument(...)");

                    oAction.setParameter("objectId", "47zhStzVozjspPzkj6dhxghaKdgIlbtDS4wqPia7AxE");
                    oAction.setParameter("fileName", this._file.name);
                    oAction.setParameter("content", base64);  // ✅ only defined params

                    await oAction.execute();

                    sap.m.MessageToast.show("File uploaded successfully");

                    this._file = null;
                    this.byId("fileUploader").clear();

                    this.loadDocuments();

                } catch (error) {
                    console.error("Upload error:", error);
                    sap.m.MessageBox.error("Upload failed");
                }
            };

            reader.readAsDataURL(this._file);
        },



        onDownload: async function (oEvent) {

            const oRow = oEvent.getSource()
                .getBindingContext()
                .getObject();

            const sObjectId =
                oRow.object.properties["cmis:objectId"].value;

            const sFileName =
                oRow.object.properties["cmis:name"].value;

            const sMimeType =
                oRow.object.properties["cmis:contentStreamMimeType"]?.value
                || "application/octet-stream";

            try {

                const oModel = this.getOwnerComponent().getModel();
                const oAction = oModel.bindContext("/downloadDocument(...)");

                oAction.setParameter("cmisObjectId", sObjectId);

                await oAction.execute();

                const base64 = oAction.getBoundContext().getObject().value;

                const blob = new Blob(
                    [Uint8Array.from(atob(base64), c => c.charCodeAt(0))],
                    { type: sMimeType }
                );

                const url = URL.createObjectURL(blob);

                const link = document.createElement("a");
                link.href = url;
                link.download = sFileName;
                link.click();

                URL.revokeObjectURL(url);

            } catch (error) {
                console.error(error);
                sap.m.MessageBox.error("Download failed");
            }
        }
        //         onDownload: function (oEvent) {

        //     const oRow = oEvent.getSource()
        //         .getBindingContext()
        //         .getObject();

        //     const sObjectId =
        //         oRow.object.properties["cmis:objectId"].value;

        //     const oModel = this.getOwnerComponent().getModel();

        //     // Build action URL manually
        //     const sServiceUrl = oModel.sServiceUrl;

        //     const sUrl = `${sServiceUrl}downloadDocument(cmisObjectId='${sObjectId}')`;

        //     // Trigger browser download directly
        //     window.open(sUrl, "_blank");
        // }
        // onDownload: function (oEvent) {
        //     const oRow = oEvent.getSource()
        //         .getBindingContext()
        //         .getObject();

        //     const objectId = oRow.object.properties["cmis:objectId"].value;

        //     const oModel = this.getOwnerComponent().getModel();
        //     const serviceUrl = oModel.sServiceUrl;
        //     const url = serviceUrl + `downloadDocument(objectId='${objectId}')`;

        //     // Get CSRF token first (required for CAP OData calls)
        //     const csrfToken = oModel.getSecurityToken
        //         ? oModel.getSecurityToken()
        //         : null;

        //     const headers = { "Accept": "application/octet-stream" };
        //     if (csrfToken) headers["X-CSRF-Token"] = csrfToken;

        //     fetch(url, { headers })
        //         .then(response => {
        //             if (!response.ok) throw new Error("Download failed: " + response.status);

        //             // Extract filename from Content-Disposition if available
        //             const disposition = response.headers.get("Content-Disposition");
        //             const filenameMatch = disposition && disposition.match(/filename="?([^";\n]+)"?/);
        //             const filename = filenameMatch ? filenameMatch[1] : "document";

        //             return response.blob().then(blob => ({ blob, filename }));
        //         })
        //         .then(({ blob, filename }) => {
        //             // Trigger browser download
        //             const blobUrl = URL.createObjectURL(blob);
        //             const a = document.createElement("a");
        //             a.href = blobUrl;
        //             a.download = filename;
        //             document.body.appendChild(a);
        //             a.click();
        //             document.body.removeChild(a);
        //             URL.revokeObjectURL(blobUrl);
        //         })
        //         .catch(err => {
        //             console.error(err);
        //             sap.m.MessageToast.show("Failed to download document.");
        //         });
        // }
        // onDownload: function (oEvent) {
        //     const oRow = oEvent.getSource().getBindingContext().getObject();

        //     // Extract ID
        //     const objectId = oRow.object.properties["cmis:objectId"].value;

        //     const oModel = this.getOwnerComponent().getModel();
        //     const serviceUrl = oModel.getServiceUrl();

        //     // Adjustment: encodeURIComponent handles special characters in the ID
        //     const url = serviceUrl + "downloadDocument(objectId='" + encodeURIComponent(objectId) + "')";

        //     // Open in new tab triggers the browser download
        //     window.open(url, "_blank");
        // }
        // onDownload: function (oEvent) {

        //     const oRow = oEvent.getSource().getBindingContext().getObject();

        //     const objectId = oRow.object.properties["cmis:objectId"].value;

        //     const url = this.getBaseURL() + "/odata/v4/dms/downloadDocument";

        //             $.ajax({
        //                 url: url,
        //                 method: "POST",
        //                 contentType: "application/json",
        //                 data: JSON.stringify(objectId),

        //                 xhrFields: {
        //                     responseType: "blob"
        //                 },

        //                 success: function (data, status, xhr) {

        //                     let filename = "download";

        //                     const disposition = xhr.getResponseHeader("Content-Disposition");

        //                     if (disposition && disposition.indexOf("filename=") !== -1) {
        //                         filename = disposition.split("filename=")[1].replace(/"/g, "");
        //                     }

        //                     const blob = new Blob([data]);

        //                     const downloadUrl = window.URL.createObjectURL(blob);

        //                     const link = document.createElement("a");
        //                     link.href = downloadUrl;
        //                     link.download = filename;

        //                     document.body.appendChild(link);
        //                     link.click();

        //                     document.body.removeChild(link);

        //                     window.URL.revokeObjectURL(downloadUrl);
        //                 },

        //                 error: function (err) {
        //                     console.error("Download failed", err);
        //                 }

        //             });

        //         }

    });
});