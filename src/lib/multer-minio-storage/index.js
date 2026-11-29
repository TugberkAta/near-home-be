/* eslint-disable func-names */
/* eslint-disable no-underscore-dangle */
/* eslint-disable no-console */
const { v4: uuidv4 } = require("uuid");
const path = require("path");
const { Transform, pipeline } = require("stream");
const { DeleteObjectCommand } = require("@aws-sdk/client-s3");
const { Upload } = require("@aws-sdk/lib-storage");
const {
  getS3Client,
  getBucketName,
  getPublicBaseUrl
} = require("~root/lib/minio/config");

function MulterMinioStorage() {}

MulterMinioStorage.prototype._handleFile = function _handleFile(req, file, cb) {
  const uniqFileName = uuidv4();
  const fileExt = path.extname(file.originalname);
  const key = `${uniqFileName}${fileExt}`;

  const bucket = getBucketName();
  const client = getS3Client();

  let size = 0;
  const countBytes = new Transform({
    transform(chunk, encoding, next) {
      size += chunk.length;
      next(null, chunk);
    }
  });
  // A read error destroys countBytes, which fails the upload below.
  pipeline(file.stream, countBytes, () => {});

  const upload = new Upload({
    client,
    params: { Bucket: bucket, Key: key, Body: countBytes }
  });

  upload.done().then(
    result =>
      cb(null, {
        bucket,
        key,
        size,
        etag: (result.ETag || "").replace(/"/g, ""),
        versionId: result.VersionId || null,
        publicURL: `${getPublicBaseUrl()}/${bucket}/${key}`
      }),
    err => {
      console.log(err);
      cb(err);
    }
  );
};

MulterMinioStorage.prototype._removeFile = function _removeFile(req, file, cb) {
  getS3Client()
    .send(new DeleteObjectCommand({ Bucket: file.bucket, Key: file.key }))
    .then(
      () => cb(null),
      err => {
        console.log("Unable to remove object", err);
        cb(err);
      }
    );
};

module.exports = opts => {
  return new MulterMinioStorage(opts);
};
