import PDFDocument from 'pdfkit';

export function exportAssessmentToPdf(projectedAssessment) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      margin: 50,
      bufferPages: true,
      info: {
        Title: `${projectedAssessment.title} (v${projectedAssessment.versionNumber})`,
        Author: 'SyllabusForge AI'
      }
    });

    const chunks = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const isEducator = projectedAssessment.variant === 'educator';

    doc.fontSize(20).font('Helvetica-Bold').text(projectedAssessment.title, { align: 'left' });
    doc.moveDown(0.3);
    doc
      .fontSize(10)
      .font('Helvetica')
      .fillColor('#475569')
      .text(
        `Version ${projectedAssessment.versionNumber}  |  ${isEducator ? 'Educator Answer Key' : 'Student Assessment'}  |  ${projectedAssessment.questionCount} Questions  |  Total Marks: ${projectedAssessment.totalMarks}`
      );

    if (projectedAssessment.subject || projectedAssessment.targetAudience) {
      doc.text(
        [
          projectedAssessment.subject ? `Subject: ${projectedAssessment.subject}` : '',
          projectedAssessment.targetAudience ? `Audience: ${projectedAssessment.targetAudience}` : ''
        ]
          .filter(Boolean)
          .join('  |  ')
      );
    }

    doc.fillColor('#0f172a');

    if (projectedAssessment.description) {
      doc.moveDown(0.5);
      doc.fontSize(10).font('Helvetica').text(projectedAssessment.description);
    }

    if (projectedAssessment.instructions) {
      doc.moveDown(0.5);
      doc.fontSize(11).font('Helvetica-Bold').text('Instructions');
      doc.fontSize(10).font('Helvetica').text(projectedAssessment.instructions);
    }

    if (!isEducator) {
      doc.moveDown(0.7);
      doc.fontSize(10).font('Helvetica').text('Name: ____________________________________    Date: ___________________');
    }

    doc.moveDown(0.8);
    doc.moveTo(50, doc.y).lineTo(545, doc.y).strokeColor('#cbd5e1').stroke();
    doc.moveDown(0.8);

    for (const item of projectedAssessment.items) {
      if (doc.y > 700) {
        doc.addPage();
      }

      doc
        .fontSize(11)
        .font('Helvetica-Bold')
        .fillColor('#0f172a')
        .text(`Q${item.position}. ${item.questionText} (${item.marks} mark${item.marks === 1 ? '' : 's'})`);

      doc
        .fontSize(8.5)
        .font('Helvetica')
        .fillColor('#64748b')
        .text(
          `Type: ${item.questionType.toUpperCase()}  |  Difficulty: ${item.difficulty}  |  Bloom: ${item.bloomLevel}${item.topic ? `  |  Topic: ${item.topic}` : ''}`
        );

      doc.moveDown(0.3);
      doc.fillColor('#0f172a').fontSize(10).font('Helvetica');

      if (item.questionType === 'mcq') {
        const options = item.questionData?.options || [];
        for (const opt of options) {
          doc.text(`   ${opt.id}. ${opt.text}`);
        }
        if (isEducator) {
          doc.moveDown(0.2);
          doc.font('Helvetica-Bold').fillColor('#0f766e').text(`   Correct Answer: ${item.questionData?.correctOptionId || ''}`);
          doc.fillColor('#0f172a').font('Helvetica');
        }
      } else {
        doc.font('Helvetica-Bold').text(`   Language: ${item.questionData?.language || ''}`);
        doc.font('Courier').fontSize(9).text(item.questionData?.buggyCode || '', { indent: 16 });
        doc.font('Helvetica').fontSize(10);
        if (item.questionData?.expectedBehavior) {
          doc.moveDown(0.2);
          doc.text(`   Expected Behavior: ${item.questionData.expectedBehavior}`);
        }
        if (isEducator) {
          doc.moveDown(0.2);
          doc.font('Helvetica-Bold').fillColor('#0f766e').text(`   Bug Description: ${item.questionData?.bugDescription || ''}`);
          doc.font('Courier').fontSize(9).text(item.questionData?.correctedCode || '', { indent: 16 });
          doc.fillColor('#0f172a').font('Helvetica').fontSize(10);
        }
      }

      if (isEducator && item.explanation) {
        doc.moveDown(0.2);
        doc.font('Helvetica-Oblique').fillColor('#334155').text(`   Explanation: ${item.explanation}`);
        doc.fillColor('#0f172a').font('Helvetica');
      }

      doc.moveDown(0.8);
    }

    doc.end();
  });
}
