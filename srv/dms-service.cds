service DMSService {

  action uploadDocument(
      objectId: String,
      fileName: String,
      content: LargeBinary
  ) returns String;

  action getDocuments(
      objectId: String
  ) returns array of Document;
  
  action deleteDocument(objectId : String) returns String;
  action createFolder(
    parentId   : String,
    folderName : String
) returns String;

  action downloadDocument(
      objectId: String
  )
  
}


type Document {
  objectId  : String;
  fileName  : String;
  mimeType  : String;
  createdAt : String;
}
