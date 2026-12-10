import { mocked } from 'ts-jest/utils';

describe('RenderingService', () => {
  beforeEach(() => {
    // Set up test data
    // jest.mock('aws-sdk');
  });
  afterEach(() => {
    // jest.unmock('aws-sdk');
  });

  describe('#renderPDF', () => {
    test('render pdf with correct data', async () => {
      // const mockedS3 = mocked(S3);
      // const mockedChromium = mocked(chromium);
      // mockedChromium.puppeteer.launch = jest.fn().mockResolvedValue({
      //     newPage: jest.fn().mockResolvedValue({
      //         setContent: jest.fn(),
      //         pdf: jest.fn().mockResolvedValue(Buffer.from('')),
      //     }),
      //     close: jest.fn(),
      // });
      // mockedS3.prototype.upload = jest.fn().mockImplementationOnce(() => {
      //     return {
      //         promise: jest.fn().mockResolvedValue(
      //             {
      //                 Key: 'Key',
      //                 location: 'location',
      //             }
      //         ),
      //     };
      // });
      // const pdf = {
      //     id: '3521c494-3466-4958-ba91-672ce6de4c02',
      //     bodyTemplate: '<h1>This is a rendering test</h1>',
      //     headerTemplate: '<h1>This is a header</h1>',
      //     footerTemplate: '<h1>This is a footer</h1>',
      // };
      // const renderingService: RenderingService = new RenderingService();
      // const result = await renderingService.renderPDF(pdf.id, pdf.bodyTemplate, {
      //     headerTemplate: pdf.headerTemplate,
      //     footerTemplate: pdf.footerTemplate,
      // });
      // expect(mockedS3.prototype.upload).toBeCalled();
      // expect(mockedChromium.puppeteer.launch).toBeCalled();
      // expect(result.success).toBe(true);
    });
  });
});
