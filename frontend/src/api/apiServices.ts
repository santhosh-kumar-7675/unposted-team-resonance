import Axios from "./api";

export type ProcessRecordingType = {
  file: File;
  language: string;
  topic: string;
  testmode: boolean;
};

export type onProcessRecordingType = {
  text_input: string;
  language: string;
  topic: string;
  testmode: boolean;
}

export const onProcessRecording = async (payload: FormData) => {
  try {
    const res = await Axios.post("get-transcript-alone", payload);
    if (res?.status == 200) {
      return {
        status: true,
        data: res?.data,
        message: "Recording processed successfully!!",
      };
    }
  } catch (error: any) {
    return { status: false, message: error.message };
  }
};


export const onProcessTranscript = async (payload: FormData) => {
  try {
    const res = await Axios.post("summarize-alone", payload, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    if (res.status === 200) {
      return {
        status: true,
        data: res.data,
        message: "Recording processed successfully!",
      };
    }

    return { status: false, message: "Unexpected response from server." };
  } catch (error: any) {
    return {
      status: false,
      message:
        error?.response?.data?.message ||
        error.message ||
        "Failed to process transcript",
    };
  }
};