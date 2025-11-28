import Link from 'next/link';
import React from 'react';

export default async function PrivacyPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>;
}) {
  const query = await searchParams;

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-4 p-10 md:px-0">
      <h1 className="text-4xl font-bold">Privacy Policy</h1>
      <h2 className="text-2xl font-bold" id="introduction">
        <span>Introduction</span>
      </h2>
      <p>
        <span>
          This Privacy Policy is part of the Superstack Terms of Service at{' '}
        </span>
        <Link href={{ pathname: '/tos', query }} className="text-brand-primary">
          <strong>
            <span>superstack.xyz/tos</span>
          </strong>
        </Link>
        <span>
          . All terms, conditions, and terminology are consistent with the Terms
          of Service, and the Terms of Service are incorporated into this
          document by reference.
        </span>
      </p>
      <p>
        <span>
          This policy governs the use of the Superstack website at
          superstack.xyz and the associated tools and services. Collectively,
          the website and the associated tools and services are referred to as
          the &ldquo;Services&rdquo; in these terms. K4 Trading (US) Inc a
          Delaware Limited Liability Company
        </span>
        <span>*</span>
        <span>*</span>
        <span> </span>
        <strong>
          <span>
            (&ldquo;the operator,&rdquo; &ldquo;we,&rdquo; or &ldquo;us&rdquo;)
            operates the Services.
          </span>
        </strong>
      </p>
      <p>
        <span>
          In addition to the website and the associated tools and services, the
          Services include but are not limited to:
        </span>
      </p>
      <ul className="list-disc pl-10">
        <li>
          <p>
            <span>The Superstack App available on supported platforms. </span>
          </p>
        </li>
        <li>
          <p>
            <span>
              Trading and charting functionalities enabled through the
              Hyperliquid and Solana blockchains.
            </span>
          </p>
        </li>
      </ul>
      <p>
        <span>
          The Services do not include outside websites or platforms linked or
          interconnected to the Services. These outside platforms may have their
          own privacy policies, which control for all transactions or
          interactions on such platforms.
        </span>
      </p>
      <h2 className="text-2xl font-bold" id="blockchain-technology">
        <span>Blockchain Technology</span>
      </h2>
      <p>
        <span>
          Blockchain technology is integral to the Superstack platform.
          Blockchains are decentralized and made up of digitally recorded data
          in chains of blocks. This immutable nature of blockchain means that
          data recorded on it, such as wallet addresses and transactions, cannot
          be altered or deleted. This may affect your ability to exercise
          certain privacy rights, such as the right to erasure (&ldquo;right to
          be forgotten&rdquo;) or the right to restrict processing of your
          personal data.
        </span>
      </p>
      <h3
        className="text-xl font-bold"
        id="key-implications-of-blockchain-technology"
      >
        <strong>
          <span>Key Implications of Blockchain Technology:</span>
        </strong>
      </h3>
      <ul className="list-disc pl-10">
        <li>
          <p>
            <span>
              Data written onto the blockchain (e.g., wallet addresses and
              transaction details) is publicly available and cannot be deleted
              or altered.{' '}
            </span>
          </p>
        </li>
        <li>
          <p>
            <span>
              Superstack does not control the underlying blockchain
              infrastructure, making certain privacy rights technically
              infeasible to enforce.{' '}
            </span>
          </p>
        </li>
        <li>
          <p>
            <span>
              Superstack never has access to users&apos; private keys and cannot
              initiate transactions on users&apos; behalf
            </span>
          </p>
        </li>
        <li>
          <p>
            <span>
              Users retain full control over whether to transact on public
              blockchains, and any personal data shared on these networks
              becomes publicly accessible.
            </span>
          </p>
        </li>
      </ul>
      <p>
        <span>
          By using the Services, you acknowledge that certain interactions may
          result in public, immutable records on the blockchain. If you wish to
          ensure your privacy rights are not affected, you should avoid
          transactions on public blockchains.
        </span>
      </p>
      <h2 className="text-2xl font-bold" id="individuals-under-the-age-of-18">
        <span>Individuals Under the Age of 18</span>
      </h2>
      <p>
        <span>
          As per the Terms of Service, individuals under the age of 18 are not
          permitted to use the Services. Superstack does not knowingly collect,
          solicit, or store personal data from individuals under 18
        </span>
        <span>.</span>
      </p>
      <p>
        <span>
          In the event that we learn that personal data from someone under the
          age of 18 has been collected, we will use reasonable efforts to delete
          it from our systems. Note, however, that data recorded on the
          blockchain cannot be deleted or altered.
        </span>
      </p>
      <p>
        <span>
          If you are a parent or guardian and believe your child has provided
          personal data to Superstack, please contact us immediately at{' '}
        </span>
        <strong>
          <a
            href="mailto:support@superstack.xyz"
            className="text-brand-primary"
          >
            support@superstack.xyz
          </a>
        </strong>
      </p>
      <h2 className="text-2xl font-bold" id="data-collection">
        <span>Data Collection</span>
      </h2>
      <p>
        <span>
          We collect the following categories of information when you use the
          Services:
        </span>
      </p>
      <h3 className="text-xl font-bold" id="information-you-may-provide">
        <strong>
          <span>Information You May Provide</span>
        </strong>
      </h3>
      <ol>
        <li>
          <p>
            <strong>
              <span>Personal Identifiers</span>
            </strong>
            <span>: </span>
          </p>
          <ul className="list-disc pl-10">
            <li>
              <p>
                <span>Name </span>
              </p>
            </li>
            <li>
              <p>
                <span>Email address </span>
              </p>
            </li>
            <li>
              <p>
                <span>Phone number </span>
              </p>
            </li>
            <li>
              <p>
                <span>Postal address </span>
              </p>
            </li>
            <li>
              <p>
                <span>IP address </span>
              </p>
            </li>
            <li>
              <p>
                <span>Device identifiers </span>
              </p>
            </li>
            <li>
              <p>
                <span>Online identifiers (e.g., usernames, account IDs) </span>
              </p>
            </li>
          </ul>
        </li>
        <li>
          <p>
            <strong>
              <span>Commercial Information</span>
            </strong>
            <span>: </span>
          </p>
          <ul className="list-disc pl-10">
            <li>
              <p>
                <span>Records of purchases or trading activity </span>
              </p>
            </li>
            <li>
              <p>
                <span>Transaction history </span>
              </p>
            </li>
            <li>
              <p>
                <span>
                  Payment information (processed by third-party providers){' '}
                </span>
              </p>
            </li>
          </ul>
        </li>
        <li>
          <p>
            <strong>
              <span>Internet or Electronic Network Activity</span>
            </strong>
            <span>: </span>
          </p>
          <ul className="list-disc pl-10">
            <li>
              <p>
                <span>Browsing history within the Services </span>
              </p>
            </li>
            <li>
              <p>
                <span>Search history within the Services </span>
              </p>
            </li>
            <li>
              <p>
                <span>
                  Information about your interaction with the website,
                  application, or advertisements{' '}
                </span>
              </p>
            </li>
          </ul>
        </li>
        <li>
          <p>
            <strong>
              <span>Audio, Electronic, Visual, or Similar Information</span>
            </strong>
            <span>: </span>
          </p>
          <ul className="list-disc pl-10">
            <li>
              <p>
                <span>
                  Profile pictures or other images you upload (if any){' '}
                </span>
              </p>
            </li>
            <li>
              <p>
                <span>
                  Audio recordings from customer support calls (if
                  applicable){' '}
                </span>
              </p>
            </li>
          </ul>
        </li>
        <li>
          <p>
            <strong>
              <span>Geolocation Data</span>
            </strong>
            <span>: </span>
          </p>
          <ul className="list-disc pl-10">
            <li>
              <p>
                <span>General location information based on IP address </span>
              </p>
            </li>
            <li>
              <p>
                <span>
                  Precise location data (only if you enable location
                  services){' '}
                </span>
              </p>
            </li>
          </ul>
        </li>
        <li>
          <p>
            <strong>
              <span>Sensory Data</span>
            </strong>
            <span>: </span>
          </p>
          <ul className="list-disc pl-10">
            <li>
              <p>
                <span>
                  Audio recordings from support interactions (with consent){' '}
                </span>
              </p>
            </li>
          </ul>
        </li>
        <li>
          <p>
            <strong>
              <span>Professional or Employment-Related Information</span>
            </strong>
            <span>: </span>
          </p>
          <ul className="list-disc pl-10">
            <li>
              <p>
                <span>
                  Job title or profession (if relevant to service
                  provision){' '}
                </span>
              </p>
            </li>
          </ul>
        </li>
        <li>
          <p>
            <strong>
              <span>Inferences</span>
            </strong>
            <span>: </span>
          </p>
          <ul className="list-disc pl-10">
            <li>
              <p>
                <span>
                  Profiles reflecting preferences, characteristics, or
                  behavior{' '}
                </span>
              </p>
            </li>
            <li>
              <p>
                <span>
                  Analytical insights derived from your usage patterns{' '}
                </span>
              </p>
            </li>
          </ul>
        </li>
      </ol>
      <h2 className="text-2xl font-bold" id="how-we-use-your-information">
        <span>How We Use Your Information</span>
      </h2>
      <p>
        <span>
          We use the collected information for the following purposes:
        </span>
      </p>
      <ol>
        <li>
          <p>
            <strong>
              <span>Service Provision</span>
            </strong>
            <span>: </span>
          </p>
          <ul className="list-disc pl-10">
            <li>
              <p>
                <span>To provide and maintain the Services </span>
              </p>
            </li>
            <li>
              <p>
                <span>To process transactions and trading activities </span>
              </p>
            </li>
            <li>
              <p>
                <span>To authenticate users and secure accounts </span>
              </p>
            </li>
          </ul>
        </li>
        <li>
          <p>
            <strong>
              <span>Communication</span>
            </strong>
            <span>: </span>
          </p>
          <ul className="list-disc pl-10">
            <li>
              <p>
                <span>
                  To respond to inquiries and provide customer support{' '}
                </span>
              </p>
            </li>
            <li>
              <p>
                <span>
                  To send important updates about the Services or policy
                  changes{' '}
                </span>
              </p>
            </li>
            <li>
              <p>
                <span>
                  To send marketing communications (with your consent where
                  required){' '}
                </span>
              </p>
            </li>
          </ul>
        </li>
        <li>
          <p>
            <strong>
              <span>Improvement and Analytics</span>
            </strong>
            <span>: </span>
          </p>
          <ul className="list-disc pl-10">
            <li>
              <p>
                <span>To analyze usage patterns and improve the Services </span>
              </p>
            </li>
            <li>
              <p>
                <span>To conduct research and development </span>
              </p>
            </li>
            <li>
              <p>
                <span>To personalize your experience </span>
              </p>
            </li>
          </ul>
        </li>
        <li>
          <p>
            <strong>
              <span>Legal and Compliance</span>
            </strong>
            <span>: </span>
          </p>
          <ul className="list-disc pl-10">
            <li>
              <p>
                <span>Comply with legal obligations. </span>
              </p>
            </li>
            <li>
              <p>
                <span>
                  To detect, prevent, and address fraud or security issues{' '}
                </span>
              </p>
            </li>
            <li>
              <p>
                <span>To enforce our Terms of Service </span>
              </p>
            </li>
          </ul>
        </li>
      </ol>
      <h2 className="text-2xl font-bold" id="legal-basis-for-processing">
        <span>Legal Basis for Processing</span>
      </h2>
      <p>
        <span>
          Our legal basis for processing your personal data depends on the
          specific information and the context in which we collect it:
        </span>
      </p>
      <ol>
        <li>
          <p>
            <strong>
              <span>Contract Performance</span>
            </strong>
            <span>
              : Processing necessary to provide the Services under our Terms of
              Service.{' '}
            </span>
          </p>
        </li>
        <li>
          <p>
            <strong>
              <span>Legitimate Interests</span>
            </strong>
            <span>
              : Processing necessary for our legitimate business interests, such
              as improving Services, fraud prevention, and analytics.{' '}
            </span>
          </p>
        </li>
        <li>
          <p>
            <strong>
              <span>Legal Compliance</span>
            </strong>
            <span>
              : Processing required to comply with applicable laws and
              regulations.{' '}
            </span>
          </p>
        </li>
        <li>
          <p>
            <strong>
              <span>Consent</span>
            </strong>
            <span>
              : Processing based on your explicit consent (e.g., for marketing
              communications).{' '}
            </span>
          </p>
        </li>
      </ol>
      <h2 className="text-2xl font-bold" id="information-sharing">
        <span>Information Sharing</span>
      </h2>
      <p>
        <span>
          We may share your information in the following circumstances:
        </span>
      </p>
      <ol>
        <li>
          <p>
            <strong>
              <span>Service Providers</span>
            </strong>
            <span>
              : We may share information with third-party service providers who
              help us operate the Services (e.g., analytics providers, hosting
              services).{' '}
            </span>
          </p>
        </li>
        <li>
          <p>
            <strong>
              <span>Legal Requirements</span>
            </strong>
            <span>
              : We may disclose information when required by law, court order,
              or government request.{' '}
            </span>
          </p>
        </li>
        <li>
          <p>
            <strong>
              <span>Business Transfers</span>
            </strong>
            <span>
              : In the event of a merger, acquisition, or sale of assets, your
              information may be transferred as part of the transaction.{' '}
            </span>
          </p>
        </li>
        <li>
          <p>
            <strong>
              <span>Protection of Rights</span>
            </strong>
            <span>
              : We may share information to protect our rights, property, or
              safety, or that of our users or the public.{' '}
            </span>
          </p>
        </li>
        <li>
          <p>
            <strong>
              <span>With Your Consent</span>
            </strong>
            <span>
              : We may share information with your explicit consent or at your
              direction.{' '}
            </span>
          </p>
        </li>
      </ol>
      <h2 className="text-2xl font-bold" id="data-retention">
        <span>Data Retention</span>
      </h2>
      <p>
        <span>
          We retain your information for as long as necessary to provide the
          Services, comply with legal obligations, resolve disputes, and enforce
          our agreements. Specific retention periods depend on the type of
          information:
        </span>
      </p>
      <ol>
        <li>
          <p>
            <strong>
              <span>Account Information</span>
            </strong>
            <span>
              : Retained for the duration of your account and a reasonable
              period thereafter for legal and business purposes.{' '}
            </span>
          </p>
        </li>
        <li>
          <p>
            <strong>
              <span>Transaction Data</span>
            </strong>
            <span>
              : Retained as required by applicable laws and regulations
              (typically several years).{' '}
            </span>
          </p>
        </li>
        <li>
          <p>
            <strong>
              <span>Analytics Data</span>
            </strong>
            <span>
              : Typically retained for up to 24 months, unless longer retention
              is required for specific business purposes.{' '}
            </span>
          </p>
        </li>
        <li>
          <p>
            <strong>
              <span>Marketing Data</span>
            </strong>
            <span>
              : Retained until you withdraw consent or unsubscribe from
              communications.{' '}
            </span>
          </p>
        </li>
      </ol>
      <p>
        <span>
          Note that data recorded on the blockchain cannot be deleted or altered
          due to the immutable nature of blockchain technology.
        </span>
      </p>
      <h2 className="text-2xl font-bold" id="data-security">
        <span>Data Security</span>
      </h2>
      <p>
        <span>
          We implement appropriate technical and organizational measures to
          protect your personal data against unauthorized access, alteration,
          disclosure, or destruction. These measures include:
        </span>
      </p>
      <ul className="list-disc pl-10">
        <li>
          <p>
            <span>Encryption of data in transit and at rest </span>
          </p>
        </li>
        <li>
          <p>
            <span>Access controls and authentication requirements </span>
          </p>
        </li>
        <li>
          <p>
            <span>Regular security assessments and updates </span>
          </p>
        </li>
        <li>
          <p>
            <span>Employee training on data protection practices </span>
          </p>
        </li>
      </ul>
      <p>
        <span>
          However, no method of transmission over the internet or electronic
          storage is 100% secure. While we strive to protect your personal data,
          we cannot guarantee absolute security.
        </span>
      </p>
      <h2 className="text-2xl font-bold" id="your-rights">
        <span>Your Rights</span>
      </h2>
      <p>
        <span>
          Depending on your jurisdiction, you may have certain rights regarding
          your personal data:
        </span>
      </p>
      <ol>
        <li>
          <p>
            <strong>
              <span>Right to Access</span>
            </strong>
            <span>
              : You can request information about the personal data we hold
              about you.{' '}
            </span>
          </p>
        </li>
        <li>
          <p>
            <strong>
              <span>Right to Rectification</span>
            </strong>
            <span>
              : You can request correction of inaccurate or incomplete personal
              data.{' '}
            </span>
          </p>
        </li>
        <li>
          <p>
            <strong>
              <span>Right to Erasure</span>
            </strong>
            <span>
              : You can request deletion of your personal data in certain
              circumstances.{' '}
            </span>
          </p>
        </li>
        <li>
          <p>
            <strong>
              <span>Right to Restrict Processing</span>
            </strong>
            <span>
              : You can request that we limit how we process your personal
              data.{' '}
            </span>
          </p>
        </li>
        <li>
          <p>
            <strong>
              <span>Right to Data Portability</span>
            </strong>
            <span>
              : You can request a copy of your personal data in a structured,
              machine-readable format.{' '}
            </span>
          </p>
        </li>
        <li>
          <p>
            <strong>
              <span>Right to Object</span>
            </strong>
            <span>
              : You can object to certain types of processing, such as
              processing for direct marketing.{' '}
            </span>
          </p>
        </li>
        <li>
          <p>
            <strong>
              <span>Right to Withdraw Consent</span>
            </strong>
            <span>
              : Where processing is based on consent, you can withdraw your
              consent at any time.{' '}
            </span>
          </p>
        </li>
      </ol>
      <p>
        <span>
          Please note that due to the immutable nature of blockchain technology,
          certain rights (such as erasure or restriction of processing) may not
          be technically feasible for data recorded on the blockchain.
        </span>
      </p>
      <p>
        <span>To exercise these rights, contact us at </span>
        <strong>
          <a
            href="mailto:support@superstack.xyz"
            className="text-brand-primary"
          >
            support@superstack.xyz
          </a>
        </strong>
      </p>
      <h2 className="text-2xl font-bold" id="third-party-services">
        <span>Third-Party Services</span>
      </h2>
      <p>
        <span>
          We work with third-party providers to deliver the Services. Key
          providers include:
        </span>
      </p>
      <ul className="list-disc pl-10">
        <li>
          <p>
            <strong>
              <span>Google Analytics</span>
            </strong>
            <span>: Analytics and usage monitoring.</span>
          </p>
        </li>
      </ul>
      <p>
        <span>
          Third-party providers may have their own privacy policies. Superstack
          is not responsible for the data practices of third parties.
        </span>
      </p>
      <h2 className="text-2xl font-bold" id="changes-to-this-policy">
        <span>Changes to This Policy</span>
      </h2>
      <p>
        <span>
          We may update this Privacy Policy from time to time. Updates will be
          posted on our website, and continued use of the Services constitutes
          acceptance of the revised policy.
        </span>
      </p>
      <h2 className="text-2xl font-bold" id="contact-information">
        <span>Contact Information</span>
      </h2>
      <p>
        <span>
          For questions or concerns about this Privacy Policy, contact us at:
        </span>
      </p>
      <p>
        <strong>
          <span>Email</span>
        </strong>
        <span>: </span>
        <strong>
          <a
            href="mailto:support@superstack.xyz"
            className="text-brand-primary"
          >
            support@superstack.xyz
          </a>
        </strong>
        <span> </span>
      </p>
    </div>
  );
}
