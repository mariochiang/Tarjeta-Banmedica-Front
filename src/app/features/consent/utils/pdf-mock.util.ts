export class PdfMockUtil {
  static generateMockPdfBase64(title: string, content: string): string {
    const safeTitle = title.substring(0, 50).replace(/[()]/g, '');
    const safeContent = content.substring(0, 100).replace(/[()]/g, '');
    
    const pdfContent = `%PDF-1.4
1 0 obj
<<
/Type /Catalog
/Pages 2 0 R
>>
endobj
2 0 obj
<<
/Type /Pages
/Kids [3 0 R]
/Count 1
>>
endobj
3 0 obj
<<
/Type /Page
/Parent 2 0 R
/MediaBox [0 0 612 792]
/Contents 4 0 R
/Resources <<
/Font <<
/F1 <<
/Type /Font
/Subtype /Type1
/BaseFont /Helvetica
>>
>>
>>
>>
endobj
4 0 obj
<<
/Length 200
>>
stream
BT
/F1 16 Tf
72 720 Td
(${safeTitle}) Tj
0 -30 Td
/F1 12 Tf
(${safeContent}) Tj
ET
endstream
endobj
xref
0 5
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000316 00000 n 
trailer
<<
/Size 5
/Root 1 0 R
>>
startxref
556
%%EOF`;

    try {
      const cleanPdfContent = pdfContent.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
      const base64 = btoa(cleanPdfContent);
      
      if (!base64 || base64.length === 0) {
        throw new Error('Base64 generado está vacío');
      }
      
      return base64;
    } catch (error) {
      try {
        return btoa(unescape(encodeURIComponent(pdfContent)));
      } catch {
        return 'JVBERi0xLjQKJcfsj6IKNSAwIG9iago8PAovVHlwZSAvQ2F0YWxvZwovUGFnZXMgMiAwIFIKPj4KZW5kb2JqCjIgMCBvYmoKPDwKL1R5cGUgL1BhZ2VzCi9LaWRzIFszIDAgUl0KL0NvdW50IDEKPD4KZW5kb2JqCjMgMCBvYmoKPDwKL1R5cGUgL1BhZ2UKL1BhcmVudCAyIDAgUgovTWVkaWFCb3ggWzAgMCA2MTIgNzkyXQovUmVzb3VyY2VzIDw8Ci9Gb250IDw8Ci9GMSA8PAovVHlwZSAvRm9udAovU3VidHlwZSAvVHlwZTEKL0Jhc2VGb250IC9IZWx2ZXRpY2EKPj4KPj4KPj4KPj4KZW5kb2JqCjQgMCBvYmoKPDwKL0xlbmd0aCA0NAo+PgpzdHJlYW0KQlQKL0YxIDEyIFRmCjcyIDcyMCBUZAooUERGIERlbW8pIFRqCkVUCmVuZHN0cmVhbQplbmRvYmoKNSAwIG9iago8PAovU2l6ZSA1Ci9Sb290IDEgMCBSCj4+CnN0YXJ0eHJlZgoyMDAKJSVFT0Y=';
      }
    }
  }

  static isBase64(str: string): boolean {
    try {
      return btoa(atob(str)) === str;
    } catch {
      return false;
    }
  }

  static isPdf(content: string, mimeType?: string): boolean {
    if (mimeType === 'application/pdf') {
      return true;
    }
    
    if (content && content.startsWith('data:application/pdf;base64,')) {
      return true;
    }
    
    if (content && content.length > 0) {
      try {
        const decoded = atob(content);
        if (decoded.startsWith('%PDF')) {
          return true;
        }
      } catch (e) {
        if (content.startsWith('%PDF')) {
          return true;
        }
      }
    }
    
    return false;
  }
}
