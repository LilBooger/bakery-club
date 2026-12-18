package de.bakedclub.upload;

/** Ein Upload wurde aus Sicherheitsgründen abgelehnt. Die Meldung ist für Endkunden formuliert. */
public class UploadRejectedException extends RuntimeException {
    public UploadRejectedException(String message) {
        super(message);
    }

    public UploadRejectedException(String message, Throwable cause) {
        super(message, cause);
    }
}
