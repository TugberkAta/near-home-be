const { S3Client } = require("@aws-sdk/client-s3");

// Silo (pgsty/silo) is S3 compatible, so the AWS SDK talks to it.
let s3Client;

const isSSL = () => {
  const raw = process.env.MINIO_USE_SSL;
  return !raw || raw === "true" || raw === "1";
};

const getPort = () => Number(process.env.MINIO_PORT || 443);

const getBaseUrl = (host, port) => {
  const defaultPort = isSSL() ? 443 : 80;
  const suffix = port === defaultPort ? "" : `:${port}`;
  return `${isSSL() ? "https" : "http"}://${host}${suffix}`;
};

const getBucketName = () => process.env.BUCKET_NAME;

const getS3Client = () => {
  const { MINIO_HOST, MINIO_ACCESS_KEY, MINIO_SECRET_KEY } = process.env;
  if (
    !MINIO_HOST ||
    !MINIO_ACCESS_KEY ||
    !MINIO_SECRET_KEY ||
    !getBucketName()
  ) {
    throw new Error(
      "File storage is not configured. Set MINIO_HOST, MINIO_ACCESS_KEY, MINIO_SECRET_KEY, and BUCKET_NAME."
    );
  }
  if (!s3Client) {
    s3Client = new S3Client({
      endpoint: getBaseUrl(MINIO_HOST, getPort()),
      region: process.env.MINIO_REGION || "us-east-1",
      // Put the bucket in the path, Silo has no per-bucket subdomains.
      forcePathStyle: true,
      credentials: {
        accessKeyId: MINIO_ACCESS_KEY,
        secretAccessKey: MINIO_SECRET_KEY
      }
    });
  }
  return s3Client;
};

const getPublicBaseUrl = () =>
  getBaseUrl(
    process.env.MINIO_PUBLIC_HOST || process.env.MINIO_HOST,
    Number(process.env.MINIO_PUBLIC_PORT || getPort())
  );

module.exports = { getS3Client, getBucketName, getPublicBaseUrl };
