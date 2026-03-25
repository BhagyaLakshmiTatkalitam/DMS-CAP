const cds = require('@sap/cds')

const { GET, POST, expect, axios } = cds.test (__dirname+'/..')
axios.defaults.auth = { username: 'alice', password: '' }

describe('DMSService OData APIs', () => {


  it('executes uploadDocument', async () => {
    const { data } = await POST `/odata/v4/dms/uploadDocument ${
      {"objectId":"objectId-202500","fileName":"fileName-202500","mimeType":"mimeType-202500"}
    }`
    // TODO finish this test
    // expect(data.value).to...
  })
  it('executes getDocuments', async () => {
    const { data } = await POST `/odata/v4/dms/getDocuments ${
      {"objectId":"objectId-15760830"}
    }`
    // TODO finish this test
    // expect(data.value).to...
  })
  it('executes downloadDocument', async () => {
    const { data } = await POST `/odata/v4/dms/downloadDocument ${
      {"cmisObjectId":"cmisObjectId-31569061"}
    }`
    // TODO finish this test
    // expect(data.value).to...
  })
})
