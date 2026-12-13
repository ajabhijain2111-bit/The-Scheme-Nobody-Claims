import sharp from "sharp";
export const image=await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="960" height="300">
  <rect width="100%" height="100%" fill="white"/>
  <g font-family="Arial" font-size="44" fill="black">
    <text x="40" y="70">SAMPLE INCOME CERTIFICATE</text>
    <text x="40" y="155">Issue date: 2026-01-12</text>
    <text x="40" y="235">Expiry date: 2027-01-11</text>
  </g></svg>`)).png().toBuffer();
