/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "ui-avatars.com",
        port: "",
        pathname: "/api/**",
      },
      {
        protocol: "https",
        hostname: "bizpos.okobiz.com",
        port: "",
        pathname: "/images/**",
      },
      {
        protocol: "https",
        hostname: "maclink.okobiz.com",
        port: "",
        pathname: "/images/**",
      },
      {
        protocol: "http",
        hostname: "localhost",
        port: "3000",
        pathname: "/images/**",
      },
    ],
  },
  reactStrictMode: true, // This will help identify potential problems during development
  env: {
    NEXT_DEBUG: process.env.NEXT_DEBUG || "false", // Make the debug setting available as an env variable
  },
  // webpack: (config, { isServer }) => {
  //   if (!isServer) {
  //     config.resolve.fallback = {
  //       ...config.resolve.fallback,
  //       oracledb: false,
  //     };
  //   }
  //   return config;
  // },
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        oracledb: false,
        pg: false,
        "pg-query-stream": false,
      };
    }

    // Exclude knex dynamic import warning
    config.module.rules.push({
      test: /knex\/lib\/migrations\/util\/import-file\.js$/,
      use: "null-loader",
    });

    return config;
  },
  experimental: {
    serverComponentsExternalPackages: ["knex"],
  },
};

export default nextConfig;
