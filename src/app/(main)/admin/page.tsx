"use client";

import { useState } from "react";
import Image from "next/image";
import { useDropzone } from "react-dropzone";
import { Button, Input, Modal, Progress, Tag } from "antd";
import { antdMessage as message } from "@/utils/antdFeedback";
import type { ColumnsType } from "antd/es/table";
import {
  FiCheck,
  FiImage,
  FiSearch,
  FiTrash2,
  FiUploadCloud,
} from "react-icons/fi";
import { GiPerfumeBottle } from "react-icons/gi";
import PageHero from "@/components/Layout/PageHero";
import { DataTable } from "@/shared/table/DataTable";
import { AuthGuard } from "@/shared/router/AuthGuard";
import { UserRole } from "@/shared/api/enums";
import type { ProductItem } from "@/shared/api/types";
import { useProducts } from "@/hooks/useProducts";
import { useFileUpload } from "@/hooks/useFileUpload";
import { MAX_FILE_SIZE_BYTES } from "@/services/fileService";
import { productService } from "@/services/productService";
import { formatMoney } from "@/utils/formatMoney";
import { getR2ImageUrl } from "@/utils/getFileUrl";
import { formatUnitLabel } from "@/data/labels";

function ProductImageModal({
  product,
  open,
  onClose,
  onSaved,
}: {
  product: ProductItem | null;
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [uploadedId, setUploadedId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const {
    isUploading,
    progress,
    previewItems,
    uploadSingle,
    clearPreviews,
  } = useFileUpload({
    onSuccess: (file) => {
      setUploadedId(file.id);
    },
  });

  const handleClose = () => {
    clearPreviews();
    setUploadedId(null);
    onClose();
  };

  const onDrop = async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;
    clearPreviews();
    setUploadedId(null);
    await uploadSingle(acceptedFiles[0]);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: false,
    maxFiles: 1,
    maxSize: MAX_FILE_SIZE_BYTES,
    accept: {
      "image/*": [".jpeg", ".jpg", ".png", ".webp"],
    },
    disabled: isUploading || saving,
  });

  const handleSave = async () => {
    if (!product || !uploadedId) return;
    setSaving(true);
    try {
      await productService.updateProductImage(product.id, uploadedId);
      onSaved();
      message.success(`${product.name} üçün şəkil yeniləndi`);
      handleClose();
    } catch {
      message.error("Şəkil məhsula bağlanmadı");
    } finally {
      setSaving(false);
    }
  };

  const activePreview = previewItems[0];

  return (
    <Modal
      open={open}
      onCancel={handleClose}
      footer={null}
      centered
      width={500}
      destroyOnHidden
      title={
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand-gold mb-0.5">
            Məhsul şəkli
          </p>
          <p className="text-base font-bold text-brand-dark line-clamp-1">
            {product?.name}
          </p>
        </div>
      }
    >
      <div className="pt-3 space-y-4">
        <div
          {...getRootProps()}
          className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition-colors cursor-pointer
            ${
              isDragActive
                ? "border-brand-gold bg-brand-sand/70"
                : "border-brand-border bg-brand-cream/60 hover:border-brand-gold"
            }`}
        >
          <input {...getInputProps()} />
          <div className="w-12 h-12 rounded-xl bg-brand-dark text-brand-gold flex items-center justify-center mb-3">
            <FiUploadCloud className="w-6 h-6" />
          </div>
          <p className="text-sm font-semibold text-brand-dark">
            {isDragActive
              ? "Şəkli bura buraxın..."
              : "Şəkli bura sürüşdürün və ya seçmək üçün klikləyin"}
          </p>
          <p className="text-xs text-brand-muted mt-1">
            PNG, JPG, WEBP (Maksimum 10 MB)
          </p>
        </div>

        {isUploading && (
          <div>
            <div className="flex justify-between text-xs font-medium text-brand-dark mb-1">
              <span>Storage-a yüklənir...</span>
              <span>{progress}%</span>
            </div>
            <Progress percent={progress} showInfo={false} strokeColor="#D4962A" />
          </div>
        )}

        {activePreview && (
          <div className="flex items-center gap-3 rounded-xl border border-brand-border bg-white p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activePreview.url}
              alt={activePreview.name}
              className="w-16 h-16 rounded-lg object-cover border border-brand-border shrink-0"
            />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-brand-dark truncate">
                {activePreview.name}
              </p>
              {activePreview.isUploaded ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-brand-success mt-1">
                  <FiCheck />
                  Yükləndi (UUID hazırdır)
                </span>
              ) : (
                <span className="text-[11px] text-brand-muted mt-1 block">
                  Emal edilir...
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                clearPreviews();
                setUploadedId(null);
              }}
              className="p-2 rounded-lg text-red-500 hover:bg-red-50 cursor-pointer"
              title="Sil"
            >
              <FiTrash2 className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-brand-border">
          <Button onClick={handleClose}>Ləğv et</Button>
          <Button
            type="primary"
            loading={saving}
            disabled={!uploadedId || isUploading}
            onClick={handleSave}
            className="font-semibold"
          >
            Şəkli yadda saxla
          </Button>
        </div>
      </div>
    </Modal>
  );
}

function AdminProductsContent() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null);

  const { data, isLoading, refetch } = useProducts({
    query: search.trim() || undefined,
    page,
    pageSize,
  });

  const columns: ColumnsType<ProductItem> = [
    {
      title: "Şəkil",
      key: "image",
      width: 84,
      render: (_, record) => {
        const src = getR2ImageUrl(record.imageUrl);
        return src ? (
          <div className="relative w-12 h-12 rounded-lg overflow-hidden border border-brand-border">
            <Image
              src={src}
              alt={record.name}
              fill
              sizes="48px"
              className="object-cover"
            />
          </div>
        ) : (
          <div className="w-12 h-12 rounded-lg bg-brand-sand flex items-center justify-center text-brand-muted">
            <GiPerfumeBottle className="text-xl" />
          </div>
        );
      },
    },
    {
      title: "Məhsul",
      key: "name",
      render: (_, record) => (
        <div>
          <p className="font-semibold text-brand-dark text-sm">{record.name}</p>
          <p className="text-xs text-brand-muted font-mono mt-0.5">
            {record.code} · {formatUnitLabel(record.unit)}
          </p>
        </div>
      ),
    },
    {
      title: "Brend / Qrup",
      key: "meta",
      render: (_, record) => (
        <div className="flex flex-wrap gap-1.5">
          {record.brand && <Tag>{record.brand}</Tag>}
          {record.group && <Tag color="gold">{record.group}</Tag>}
        </div>
      ),
    },
    {
      title: "Qiymət",
      dataIndex: "price",
      key: "price",
      width: 130,
      render: (price: number, record) => (
        <span className="font-bold text-brand-dark tabular-nums">
          {formatMoney(price, record.currencyCode)}
        </span>
      ),
    },
    {
      title: "Əməliyyat",
      key: "actions",
      width: 170,
      align: "right",
      render: (_, record) => (
        <Button
          type="primary"
          size="small"
          icon={<FiImage />}
          onClick={() => setEditingProduct(record)}
          className="font-medium"
        >
          {record.imageUrl ? "Şəkli dəyiş" : "Şəkil əlavə et"}
        </Button>
      ),
    },
  ];

  return (
    <section className="min-h-screen py-8 md:py-12">
      <div className="container">
        <PageHero
          eyebrow="Super Admin Panel"
          title="Məhsul şəkillərinin idarəetməsi"
          subtitle="Kataloq məhsullarına yeni şəkillər yükləyin və mövcud vizualları yeniləyin."
          highlights={[]}
        />

        <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-brand-gold text-xs font-bold uppercase tracking-[0.2em] mb-1">
              İdarəetmə
            </p>
            <h1 className="text-2xl font-bold text-brand-dark">
              Məhsullar ({data?.total ?? 0})
            </h1>
          </div>

          <Input
            allowClear
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            prefix={<FiSearch className="text-brand-muted" />}
            placeholder="Məhsul adı və ya kodu ilə axtar..."
            className="w-full sm:w-80 rounded-xl"
          />
        </div>

        <DataTable<ProductItem>
          columns={columns}
          dataSource={data?.items ?? []}
          loading={isLoading}
          total={data?.total ?? 0}
          page={page}
          pageSize={pageSize}
          onPageChange={(nextPage, nextSize) => {
            setPage(nextPage);
            setPageSize(nextSize);
          }}
        />
      </div>

      <ProductImageModal
        product={editingProduct}
        open={Boolean(editingProduct)}
        onClose={() => setEditingProduct(null)}
        onSaved={() => {
          refetch();
        }}
      />
    </section>
  );
}

/**
 * Yalnız SUPER_ADMIN rolu ilə qorunan Admin səhifəsi.
 * Adi istifadəçilər daxil olduqda 403 Forbidden görür,
 * daxil olmamış istifadəçilər isə /login?redirect=/admin ünvanına yönləndirilir.
 */
export default function AdminPage() {
  return (
    <AuthGuard allowedRoles={[UserRole.SUPER_ADMIN]}>
      <AdminProductsContent />
    </AuthGuard>
  );
}
