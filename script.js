// AWS to GCP IAM Policy Converter
class PolicyConverter {
    constructor() {
        this.awsToGcpRoleMapping = {
            's3:GetObject': 'storage.objects.get',
            's3:PutObject': 'storage.objects.create',
            's3:DeleteObject': 'storage.objects.delete',
            's3:ListBucket': 'storage.buckets.get',
            's3:GetBucketLocation': 'storage.buckets.get',
            'ec2:DescribeInstances': 'compute.instances.list',
            'ec2:StartInstances': 'compute.instances.start',
            'ec2:StopInstances': 'compute.instances.stop',
            'ec2:TerminateInstances': 'compute.instances.delete',
            'rds:DescribeDBInstances': 'cloudsql.instances.list',
            'rds:CreateDBInstance': 'cloudsql.instances.create',
            'rds:DeleteDBInstance': 'cloudsql.instances.delete',
            'lambda:InvokeFunction': 'cloudfunctions.functions.invoke',
            'lambda:CreateFunction': 'cloudfunctions.functions.create',
            'lambda:DeleteFunction': 'cloudfunctions.functions.delete',
            'logs:CreateLogGroup': 'logging.logs.create',
            'logs:CreateLogStream': 'logging.logs.create',
            'logs:PutLogEvents': 'logging.logs.write',
            'iam:GetUser': 'iam.serviceAccounts.get',
            'iam:CreateUser': 'iam.serviceAccounts.create',
            'iam:DeleteUser': 'iam.serviceAccounts.delete',
            'iam:AttachUserPolicy': 'iam.serviceAccounts.setIamPolicy',
            'iam:DetachUserPolicy': 'iam.serviceAccounts.setIamPolicy',
            'iam:ListAttachedUserPolicies': 'iam.serviceAccounts.getIamPolicy',
            'iam:PassRole': 'iam.roles.get',
            'sts:AssumeRole': 'iam.roles.get',
            'kms:Decrypt': 'cloudkms.cryptoKeys.decrypt',
            'kms:Encrypt': 'cloudkms.cryptoKeys.encrypt',
            'kms:GenerateDataKey': 'cloudkms.cryptoKeys.generateDataKey',
            'secretsmanager:GetSecretValue': 'secretmanager.versions.access',
            'secretsmanager:CreateSecret': 'secretmanager.secrets.create',
            'secretsmanager:DeleteSecret': 'secretmanager.secrets.delete'
        };

        this.gcpPredefinedRoles = {
            'storage.objects.get': 'roles/storage.objectViewer',
            'storage.objects.create': 'roles/storage.objectCreator',
            'storage.objects.delete': 'roles/storage.objectAdmin',
            'storage.buckets.get': 'roles/storage.objectViewer',
            'compute.instances.list': 'roles/compute.viewer',
            'compute.instances.start': 'roles/compute.instanceAdmin',
            'compute.instances.stop': 'roles/compute.instanceAdmin',
            'compute.instances.delete': 'roles/compute.instanceAdmin',
            'cloudsql.instances.list': 'roles/cloudsql.viewer',
            'cloudsql.instances.create': 'roles/cloudsql.admin',
            'cloudsql.instances.delete': 'roles/cloudsql.admin',
            'cloudfunctions.functions.invoke': 'roles/cloudfunctions.invoker',
            'cloudfunctions.functions.create': 'roles/cloudfunctions.admin',
            'cloudfunctions.functions.delete': 'roles/cloudfunctions.admin',
            'logging.logs.create': 'roles/logging.logWriter',
            'logging.logs.write': 'roles/logging.logWriter',
            'iam.serviceAccounts.get': 'roles/iam.serviceAccountViewer',
            'iam.serviceAccounts.create': 'roles/iam.serviceAccountAdmin',
            'iam.serviceAccounts.delete': 'roles/iam.serviceAccountAdmin',
            'iam.serviceAccounts.setIamPolicy': 'roles/iam.serviceAccountAdmin',
            'iam.roles.get': 'roles/iam.roleViewer',
            'cloudkms.cryptoKeys.decrypt': 'roles/cloudkms.cryptoKeyDecrypter',
            'cloudkms.cryptoKeys.encrypt': 'roles/cloudkms.cryptoKeyEncrypter',
            'cloudkms.cryptoKeys.generateDataKey': 'roles/cloudkms.cryptoKeyEncrypterDecrypter',
            'secretmanager.versions.access': 'roles/secretmanager.secretAccessor',
            'secretmanager.secrets.create': 'roles/secretmanager.admin',
            'secretmanager.secrets.delete': 'roles/secretmanager.admin'
        };

        this.initializeEventListeners();
    }

    initializeEventListeners() {
        const awsPolicyTextarea = document.getElementById('aws-policy');
        const gcpPolicyTextarea = document.getElementById('gcp-policy');

        awsPolicyTextarea.addEventListener('input', () => {
            this.updateCharCount('aws');
            this.validateJson('aws');
        });

        gcpPolicyTextarea.addEventListener('input', () => {
            this.updateCharCount('gcp');
        });
    }

    updateCharCount(type) {
        const textarea = document.getElementById(`${type}-policy`);
        const charCount = document.getElementById(`${type}-char-count`);
        charCount.textContent = `${textarea.value.length} characters`;
    }

    validateJson(type) {
        const textarea = document.getElementById(`${type}-policy`);
        const value = textarea.value.trim();
        
        if (!value) return true;

        try {
            JSON.parse(value);
            textarea.style.borderColor = '#10b981';
            return true;
        } catch (error) {
            textarea.style.borderColor = '#ef4444';
            return false;
        }
    }

    parseAwsPolicy(policyJson) {
        try {
            const policy = JSON.parse(policyJson);
            
            if (!policy.Version || !policy.Statement) {
                throw new Error('Invalid AWS policy format. Must contain Version and Statement fields.');
            }

            if (!Array.isArray(policy.Statement)) {
                policy.Statement = [policy.Statement];
            }

            return policy;
        } catch (error) {
            throw new Error(`Failed to parse AWS policy: ${error.message}`);
        }
    }

    convertStatementToGcpBindings(statement) {
        const bindings = [];
        const members = this.extractMembers(statement);
        const permissions = this.extractPermissions(statement);

        // Group permissions by GCP role
        const roleGroups = {};
        
        permissions.forEach(permission => {
            const gcpRole = this.awsToGcpRoleMapping[permission] || this.gcpPredefinedRoles[permission];
            if (gcpRole) {
                if (!roleGroups[gcpRole]) {
                    roleGroups[gcpRole] = [];
                }
                roleGroups[gcpRole].push(permission);
            }
        });

        // Create IAM bindings for each role
        Object.keys(roleGroups).forEach(role => {
            const binding = {
                role: role,
                members: members
            };
            bindings.push(binding);
        });

        return bindings;
    }

    extractMembers(statement) {
        const members = [];
        
        if (statement.Principal) {
            if (statement.Principal.AWS) {
                const awsPrincipals = Array.isArray(statement.Principal.AWS) 
                    ? statement.Principal.AWS 
                    : [statement.Principal.AWS];
                
                awsPrincipals.forEach(principal => {
                    if (principal === '*') {
                        members.push('allUsers');
                    } else if (principal.startsWith('arn:aws:iam::')) {
                        // Convert AWS ARN to GCP member format
                        const accountId = principal.split(':')[4];
                        members.push(`user:aws-${accountId}@your-domain.com`);
                    } else {
                        members.push(`user:${principal}@your-domain.com`);
                    }
                });
            }
        }

        // If no principal specified, assume it's for the current user
        if (members.length === 0) {
            members.push('user:current-user@your-domain.com');
        }

        return members;
    }

    extractPermissions(statement) {
        const permissions = [];
        
        if (statement.Action) {
            const actions = Array.isArray(statement.Action) ? statement.Action : [statement.Action];
            permissions.push(...actions);
        }

        return permissions;
    }

    convertAwsToGcp(awsPolicyJson) {
        try {
            const awsPolicy = this.parseAwsPolicy(awsPolicyJson);
            const gcpBindings = [];

            awsPolicy.Statement.forEach(statement => {
                const bindings = this.convertStatementToGcpBindings(statement);
                gcpBindings.push(...bindings);
            });

            return {
                bindings: gcpBindings,
                originalPolicy: awsPolicy
            };
        } catch (error) {
            throw error;
        }
    }

    generateGcpPolicyJson(gcpBindings) {
        return JSON.stringify({
            bindings: gcpBindings
        }, null, 2);
    }

    generateComparison(awsPolicy, gcpBindings) {
        const differences = [];

        // Key differences between AWS and GCP IAM
        differences.push({
            title: "IAM Model Differences",
            description: "AWS uses resource-based policies with statements, while GCP uses role-based access control with bindings.",
            aws: "Resource-based policies with Principal, Action, Resource, and Effect",
            gcp: "Role-based bindings with role and members arrays"
        });

        differences.push({
            title: "Permission Granularity",
            description: "AWS provides fine-grained permissions, while GCP uses predefined roles that bundle related permissions.",
            aws: "Individual service actions (e.g., s3:GetObject, s3:PutObject)",
            gcp: "Predefined roles (e.g., roles/storage.objectViewer, roles/storage.objectAdmin)"
        });

        differences.push({
            title: "Principal Handling",
            description: "AWS uses ARNs for principals, while GCP uses email-based member identifiers.",
            aws: "ARN format: arn:aws:iam::123456789012:user/username",
            gcp: "Email format: user:username@domain.com, serviceAccount:name@project.iam.gserviceaccount.com"
        });

        differences.push({
            title: "Resource Specification",
            description: "AWS policies specify resources explicitly, while GCP uses project-level or organization-level scoping.",
            aws: "Explicit resource ARNs in policy statements",
            gcp: "Implicit resource access based on role and project context"
        });

        return differences;
    }
}

// Global converter instance
const converter = new PolicyConverter();

// UI Functions
function convertPolicy() {
    const awsPolicyTextarea = document.getElementById('aws-policy');
    const gcpPolicyTextarea = document.getElementById('gcp-policy');
    const comparisonSection = document.getElementById('comparison-section');
    const comparisonContent = document.getElementById('comparison-content');

    const awsPolicyJson = awsPolicyTextarea.value.trim();

    if (!awsPolicyJson) {
        alert('Please enter an AWS IAM policy to convert.');
        return;
    }

    if (!converter.validateJson('aws')) {
        alert('Please enter a valid JSON policy.');
        return;
    }

    try {
        const result = converter.convertAwsToGcp(awsPolicyJson);
        const gcpPolicyJson = converter.generateGcpPolicyJson(result.bindings);
        
        gcpPolicyTextarea.value = gcpPolicyJson;
        converter.updateCharCount('gcp');

        // Generate comparison
        const differences = converter.generateComparison(result.originalPolicy, result.bindings);
        displayComparison(differences);
        
        comparisonSection.style.display = 'block';
        
    } catch (error) {
        alert(`Conversion failed: ${error.message}`);
    }
}

function displayComparison(differences) {
    const comparisonContent = document.getElementById('comparison-content');
    
    let html = '';
    differences.forEach(diff => {
        html += `
            <div class="difference-item">
                <h4>${diff.title}</h4>
                <p>${diff.description}</p>
                <div class="code-snippet">
                    <strong>AWS:</strong> ${diff.aws}
                </div>
                <div class="code-snippet">
                    <strong>GCP:</strong> ${diff.gcp}
                </div>
            </div>
        `;
    });
    
    comparisonContent.innerHTML = html;
}

function clearPolicy(type) {
    const textarea = document.getElementById(`${type}-policy`);
    textarea.value = '';
    converter.updateCharCount(type);
    
    if (type === 'aws') {
        document.getElementById('comparison-section').style.display = 'none';
    }
}

function copyToClipboard(type) {
    const textarea = document.getElementById(`${type}-policy`);
    textarea.select();
    document.execCommand('copy');
    
    // Visual feedback
    const button = event.target;
    const originalText = button.textContent;
    button.textContent = 'Copied!';
    button.style.background = '#10b981';
    
    setTimeout(() => {
        button.textContent = originalText;
        button.style.background = '#3b82f6';
    }, 2000);
}

function loadExamplePolicy() {
    const examplePolicy = {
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
                    "s3:DeleteObject",
                    "s3:ListBucket"
                ],
                "Resource": [
                    "arn:aws:s3:::example-bucket/*",
                    "arn:aws:s3:::example-bucket"
                ]
            },
            {
                "Effect": "Allow",
                "Principal": "*",
                "Action": "s3:GetObject",
                "Resource": "arn:aws:s3:::public-bucket/*"
            }
        ]
    };

    const awsPolicyTextarea = document.getElementById('aws-policy');
    awsPolicyTextarea.value = JSON.stringify(examplePolicy, null, 2);
    converter.updateCharCount('aws');
}

// Initialize character counts on page load
document.addEventListener('DOMContentLoaded', function() {
    converter.updateCharCount('aws');
    converter.updateCharCount('gcp');
});

