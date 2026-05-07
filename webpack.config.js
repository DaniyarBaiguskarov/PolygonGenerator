import path from 'path'
import HtmlWebpackPlugin from 'html-webpack-plugin';
const dir = import.meta.dirname; 

export default {
    entry: './main.js',
    output: {
        filename: 'bundle.js',
        path: path.resolve(dir, 'build'),
      },
      plugins: [
        new HtmlWebpackPlugin({
          template: './index.html',
        }),
      ],
      module: {
        rules: [
          {
            test: /\.js$/,
            exclude: /node_modules/,
            use: {
              loader: 'babel-loader',
              
              options: {
                sourceType: 'module',
                presets: ['@babel/preset-env']
              }
            }
          },
          {
            test: /\.s[ac]ss$/i,
            use: [
              "style-loader",
              "css-loader",
              "sass-loader",
            ],
          },
        ]
      },
    
      devServer: {
        static: {
          directory: path.join(dir, 'build'),
        },
        open: true,
      },
    
      mode: 'development', 
  };