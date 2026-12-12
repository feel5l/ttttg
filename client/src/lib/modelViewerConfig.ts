// Offline-first decoder locations for <model-viewer>.
//
// model-viewer reads `self.ModelViewerElement` in every element's constructor and
// falls back to gstatic.com for the Draco and Basis (KTX2) decoders. Setting the
// static class properties is not enough: each new element resets them. This module
// must therefore be imported BEFORE '@google/model-viewer'.
// The files are copied into client/public/decoders/ by `pnpm decoders:copy`.
export const DRACO_DECODER_LOCATION = '/decoders/draco/';
export const KTX2_TRANSCODER_LOCATION = '/decoders/basis/';

type ModelViewerGlobalConfig = { dracoDecoderLocation?: string; ktx2TranscoderLocation?: string };
const scope = globalThis as typeof globalThis & { ModelViewerElement?: ModelViewerGlobalConfig };
scope.ModelViewerElement = {
  ...(scope.ModelViewerElement ?? {}),
  dracoDecoderLocation: DRACO_DECODER_LOCATION,
  ktx2TranscoderLocation: KTX2_TRANSCODER_LOCATION,
};
