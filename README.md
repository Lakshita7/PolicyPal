# PolicyPal 🔄

> **AWS to Google Cloud IAM Policy Converter**

A powerful web application that converts AWS IAM policies to equivalent Google Cloud IAM bindings, designed to flatten the learning curve for enterprise customers migrating between cloud platforms.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-yellow.svg)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![HTML5](https://img.shields.io/badge/HTML5-E34F26.svg)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6.svg)](https://developer.mozilla.org/en-US/docs/Web/CSS)

## ✨ Features

- 🔄 **Side-by-side Policy Conversion**: Paste AWS IAM policies and get equivalent Google Cloud IAM bindings
- ✅ **Real-time Validation**: JSON validation with visual feedback and error highlighting
- 📊 **Policy Comparison**: Detailed explanation of differences between AWS and GCP IAM models
- 📝 **Example Policies**: Pre-loaded examples to help users get started quickly
- 🎨 **Modern UI**: Clean, responsive design optimized for enterprise users
- 📋 **Copy Functionality**: One-click copying of converted policies
- 🔍 **Service Mapping**: Supports 30+ AWS services with intelligent GCP role mapping
- 📱 **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices

## 🚀 Quick Start

### Option 1: Direct File Access
1. Clone this repository: `git clone <repository-url>`
2. Open `index.html` in your web browser
3. Start converting your AWS IAM policies!

### Option 2: Local Server (Recommended)
```bash
# Navigate to the project directory
cd PolicyPal

# Start a local server (Python 3)
python3 -m http.server 8000

# Or using Node.js (if you have it installed)
npx serve .

# Open http://localhost:8000 in your browser
```

## 📖 How to Use

1. **📝 Input AWS Policy**: Paste your AWS IAM policy JSON in the left panel
2. **🔄 Convert**: Click the "Convert Policy" button
3. **📊 Review Results**: Check the converted GCP bindings in the right panel
4. **📚 Learn Differences**: Review the comparison section to understand key differences
5. **📋 Copy & Use**: Copy the converted policy for use in your GCP environment

## 🔧 Supported AWS Services

The converter supports mapping for the following AWS services to their GCP equivalents:

| AWS Service | GCP Equivalent | Supported Actions |
|-------------|----------------|-------------------|
| **S3** | Cloud Storage | GetObject, PutObject, DeleteObject, ListBucket |
| **EC2** | Compute Engine | DescribeInstances, StartInstances, StopInstances, TerminateInstances |
| **RDS** | Cloud SQL | DescribeDBInstances, CreateDBInstance, DeleteDBInstance |
| **Lambda** | Cloud Functions | InvokeFunction, CreateFunction, DeleteFunction |
| **CloudWatch Logs** | Cloud Logging | CreateLogGroup, CreateLogStream, PutLogEvents |
| **IAM** | Cloud IAM | GetUser, CreateUser, DeleteUser, AttachUserPolicy, PassRole |
| **KMS** | Cloud KMS | Decrypt, Encrypt, GenerateDataKey |
| **Secrets Manager** | Secret Manager | GetSecretValue, CreateSecret, DeleteSecret |

## 🔍 Key Differences Explained

### 🏗️ IAM Model
| Aspect | AWS | GCP |
|--------|-----|-----|
| **Structure** | Resource-based policies with statements | Role-based access control with bindings |
| **Components** | Principal, Action, Resource, Effect | Role and members arrays |
| **Scope** | Resource-level permissions | Project/organization-level permissions |

### 🎯 Permission Granularity
| Platform | Approach | Example |
|----------|----------|---------|
| **AWS** | Fine-grained individual service actions | `s3:GetObject`, `s3:PutObject`, `s3:DeleteObject` |
| **GCP** | Predefined roles bundling related permissions | `roles/storage.objectViewer`, `roles/storage.objectAdmin` |

### 👤 Principal Handling
| Platform | Format | Example |
|----------|--------|---------|
| **AWS** | ARN-based identifiers | `arn:aws:iam::123456789012:user/username` |
| **GCP** | Email-based member identifiers | `user:username@domain.com`, `serviceAccount:name@project.iam.gserviceaccount.com` |

### 📦 Resource Specification
| Platform | Method | Scope |
|----------|--------|-------|
| **AWS** | Explicit resource ARNs in policy statements | Resource-level access control |
| **GCP** | Implicit resource access based on role and project context | Project/organization-level access control |

## 💡 Example Conversion

### 📥 Input (AWS IAM Policy)
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "AWS": "arn:aws:iam::123456789012:user/example-user"
      },
      "Action": [
        "s3:GetObject",
        "s3:PutObject",
        "s3:DeleteObject"
      ],
      "Resource": "arn:aws:s3:::example-bucket/*"
    }
  ]
}
```

### 📤 Output (GCP IAM Bindings)
```json
{
  "bindings": [
    {
      "role": "roles/storage.objectAdmin",
      "members": ["user:aws-123456789012@your-domain.com"]
    }
  ]
}
```

### 🔄 What Happened?
- **AWS Actions**: `s3:GetObject`, `s3:PutObject`, `s3:DeleteObject` → **GCP Role**: `roles/storage.objectAdmin`
- **AWS Principal**: `arn:aws:iam::123456789012:user/example-user` → **GCP Member**: `user:aws-123456789012@your-domain.com`
- **Resource**: AWS explicit S3 bucket → GCP implicit project-level access

## 🌐 Browser Compatibility

| Browser | Minimum Version | Status |
|---------|----------------|--------|
| Chrome | 60+ | ✅ Fully Supported |
| Firefox | 55+ | ✅ Fully Supported |
| Safari | 12+ | ✅ Fully Supported |
| Edge | 79+ | ✅ Fully Supported |

## 📁 Project Structure

```
PolicyPal/
├── index.html          # Main HTML application
├── styles.css          # Modern CSS styling
├── script.js           # Core conversion logic
├── README.md           # Project documentation
└── .gitignore          # Git ignore rules
```

## 🛠️ Development

### Prerequisites
- Modern web browser
- Git (for version control)
- Python 3 or Node.js (for local development server)

### Local Development
```bash
# Clone the repository
git clone <repository-url>
cd PolicyPal

# Start development server
python3 -m http.server 8000
# or
npx serve .

# Open http://localhost:8000
```

## 🤝 Contributing

We welcome contributions! This tool is designed to help enterprise customers migrate from AWS to Google Cloud.

### How to Contribute
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Areas for Contribution
- Additional AWS service mappings
- Enhanced error handling
- UI/UX improvements
- Documentation updates
- Test coverage

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built for enterprise customers migrating from AWS to Google Cloud
- Inspired by the need to flatten the learning curve for IAM policy migration
- Thanks to the open-source community for the tools and libraries used

## 📞 Support

For questions, issues, or feature requests, please:
1. Check the [Issues](https://github.com/your-username/PolicyPal/issues) page
2. Create a new issue if your question isn't answered
3. Provide detailed information about your use case

---

**Made with ❤️ for the cloud migration community**

