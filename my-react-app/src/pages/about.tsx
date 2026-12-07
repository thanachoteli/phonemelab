import Navbar from '../components/Navbar.tsx'
import { PDFViewer } from '@embedpdf/viewer-react';

export default function About() {
    
    return (
        <>
            <Navbar/>

            <h1 className="text-center text-white text-2xl">About the model</h1>
            <div className="mx-auto max-w-2xl px-4 py-5 text-lime-100">
                
                <p>
                    This is the grapheme to phoneme converter for a thai word. Currently, 
                    it is support only one word per input since it didn't have a tokenizer yet. 
                    Note that it is not extremely accurate. There is still a problem with format
                    and training. 
                </p>

                <p className="py-2 ">
                    Here is the report from wanb for more infomation about the training process 
                    and the model's architecture. 
                </p>
            </div>
            <div className="max-w-3xl mx-auto">
                <ReportPreview/>
            </div>
            


        </>
    )
}

function ReportPreview() {
    return(
    <div className="h-screen w-full">
      <PDFViewer
        src="g2p_model_report.pdf"
        style={{ height: '90%' }}
      />
    </div>
  );
}